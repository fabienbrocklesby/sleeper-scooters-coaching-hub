import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { availabilitySlots, bookings } from '../db/schema.js'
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

  const availability = await db
    .select()
    .from(availabilitySlots)
    .where(eq(availabilitySlots.coachId, coachId))

  const takenBookings = await db
    .select({
      lessonDate: bookings.lessonDate,
      startTime: bookings.startTime
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.coachId, coachId),
        eq(bookings.bookingType, 'private')
      )
    )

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

  return c.json(slots)
})

export default router
