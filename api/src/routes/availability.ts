import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { availabilitySlots, bookings, coachSkateparks, coachSkateparkExclusions, skateparks } from '../db/schema.js'
import { computeAvailableSlots } from '../lib/slots.js'

const router = new Hono()

router.get('/:id/slots', async (c) => {
  const coachId = c.req.param('id')
  const fromStr = c.req.query('from')
  const toStr = c.req.query('to')

  if (!fromStr || !toStr) {
    return c.json({ error: 'from and to query params required (YYYY-MM-DD)' }, 400)
  }

  const from = new Date(fromStr)
  const to = new Date(toStr)

  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    return c.json({ error: 'Invalid date format' }, 400)
  }

  const [availability, takenBookings, coachParkLinks, exclusions] = await Promise.all([
    db.select().from(availabilitySlots).where(eq(availabilitySlots.coachId, coachId)),
    db.select({ lessonDate: bookings.lessonDate, startTime: bookings.startTime })
      .from(bookings)
      .where(and(eq(bookings.coachId, coachId), eq(bookings.bookingType, 'private'))),
    db.select({ id: skateparks.id, name: skateparks.name, city: skateparks.city })
      .from(coachSkateparks)
      .innerJoin(skateparks, eq(coachSkateparks.skateparkId, skateparks.id))
      .where(eq(coachSkateparks.coachId, coachId)),
    db.select({ dayOfWeek: coachSkateparkExclusions.dayOfWeek, skateparkId: coachSkateparkExclusions.skateparkId })
      .from(coachSkateparkExclusions)
      .where(eq(coachSkateparkExclusions.coachId, coachId))
  ])

  const slots = computeAvailableSlots(
    availability.map(a => ({
      dayOfWeek: a.dayOfWeek,
      startTime: a.startTime,
      endTime: a.endTime
    })),
    takenBookings
      .filter(b => b.lessonDate !== null && b.startTime !== null)
      .map(b => ({
        lessonDate: b.lessonDate!,
        startTime: b.startTime!
      })),
    from,
    to
  )

  const slotsWithParks = slots.map(day => {
    const d = new Date(day.date + 'T12:00:00')
    const dow = d.getDay()
    const excludedIds = new Set(exclusions.filter(e => e.dayOfWeek === dow).map(e => e.skateparkId))
    const availableParks = coachParkLinks.filter(p => !excludedIds.has(p.id))
    return { ...day, availableParks }
  })

  return c.json(slotsWithParks)
})

export default router
