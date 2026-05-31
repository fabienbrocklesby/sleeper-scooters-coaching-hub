import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings, coaches, groupLessons, skateparks, users } from '../db/schema.js'
import { createDraftOrder } from '../services/shopify.js'
import { sendPendingBookingCoach, sendPendingBookingAdmin } from '../services/email.js'

const router = new Hono()

router.post('/', async (c) => {
  const body = await c.req.json<{
    coachId: string
    bookingType: 'private' | 'group'
    parentName: string
    parentEmail: string
    parentPhone?: string
    childName: string
    childAge?: number
    lessonDate?: string
    startTime?: string
    groupLessonId?: string
    skateparkId?: string
    notes?: string
  }>()

  const coachRows = await db
    .select({ coach: coaches, userEmail: users.email })
    .from(coaches)
    .innerJoin(users, eq(coaches.userId, users.id))
    .where(and(eq(coaches.id, body.coachId), eq(coaches.isActive, true)))
    .limit(1)
  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)
  const { coach, userEmail: coachEmail } = coachRows[0]

  let priceNzd = coach.privateRateNzd
  let whenDescription = ''
  let locationName = coach.city
  let groupLesson = null

  let parkName: string | null = null
  if (body.skateparkId) {
    const parkRows = await db.select().from(skateparks).where(eq(skateparks.id, body.skateparkId)).limit(1)
    if (parkRows[0]) parkName = parkRows[0].name
  }

  if (body.bookingType === 'private') {
    if (!body.lessonDate || !body.startTime) {
      return c.json({ error: 'lessonDate and startTime required for private bookings' }, 400)
    }
    const [h, m] = body.startTime.split(':').map(Number)
    const endH = h + 1
    const endTime = `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    const d = new Date(body.lessonDate)
    const dayName = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    whenDescription = `${dayName}, ${body.startTime} – ${endTime}`
    locationName = parkName ?? coach.city
  } else {
    if (!body.groupLessonId) {
      return c.json({ error: 'groupLessonId required for group bookings' }, 400)
    }
    const lessonRows = await db
      .select()
      .from(groupLessons)
      .where(and(eq(groupLessons.id, body.groupLessonId), eq(groupLessons.status, 'open')))
      .limit(1)
    if (!lessonRows[0]) return c.json({ error: 'Group lesson not found or full' }, 404)
    groupLesson = lessonRows[0]
    priceNzd = groupLesson.priceNzd
    locationName = groupLesson.locationName
    const d = new Date(groupLesson.startsAt)
    const dayName = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    const timeStr = d.toLocaleTimeString('en-NZ', { hour: '2-digit', minute: '2-digit' })
    whenDescription = `${dayName} at ${timeStr}`
  }

  const childInfo = body.childAge ? `${body.childName} (age ${body.childAge})` : body.childName
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000)

  const startTimeParts = body.startTime ? body.startTime.split(':').map(Number) : null
  const endTimeStr = startTimeParts
    ? `${String(startTimeParts[0] + 1).padStart(2, '0')}:${String(startTimeParts[1]).padStart(2, '0')}`
    : null

  const inserted = await db.insert(bookings).values({
    coachId: body.coachId,
    groupLessonId: body.groupLessonId ?? null,
    skateparkId: body.skateparkId ?? null,
    bookingType: body.bookingType,
    parentName: body.parentName,
    parentEmail: body.parentEmail,
    parentPhone: body.parentPhone ?? null,
    childName: body.childName,
    childAge: body.childAge ?? null,
    lessonDate: body.lessonDate ?? null,
    startTime: body.startTime ?? null,
    endTime: endTimeStr,
    status: 'pending_payment',
    notes: body.notes ?? null,
    expiresAt
  }).returning({ id: bookings.id })

  const bookingId = inserted[0].id

  const { invoiceUrl, draftOrderId } = await createDraftOrder({
    coachName: coach.name,
    priceNzd,
    bookingId,
    when: whenDescription,
    childInfo,
    location: locationName
  })

  await db
    .update(bookings)
    .set({ shopifyDraftOrderId: draftOrderId })
    .where(eq(bookings.id, bookingId))

  await Promise.allSettled([
    sendPendingBookingCoach({
      coachEmail,
      coachName: coach.name,
      childName: body.childName,
      childAge: body.childAge ?? null,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      bookingType: body.bookingType,
      when: whenDescription,
      location: locationName
    }),
    sendPendingBookingAdmin({
      adminEmail: process.env.ADMIN_EMAIL!,
      coachName: coach.name,
      childName: body.childName,
      childAge: body.childAge ?? null,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      bookingType: body.bookingType,
      when: whenDescription,
      location: locationName
    })
  ])

  return c.json({ booking_id: bookingId, checkout_url: invoiceUrl })
})

export default router
