import { Hono } from 'hono'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings, coaches, groupLessons, users } from '../db/schema.js'
import { verifyWebhookHmac } from '../services/shopify.js'
import { sendBookingConfirmation, sendCoachNewBooking, sendAdminOrderNotification } from '../services/email.js'

const router = new Hono()

router.post('/shopify', async (c) => {
  const hmac = c.req.header('X-Shopify-Hmac-Sha256')
  if (!hmac) return c.json({ error: 'Missing HMAC' }, 401)

  const rawBody = await c.req.text()
  if (!verifyWebhookHmac(rawBody, hmac)) return c.json({ error: 'Invalid HMAC' }, 401)

  const order = JSON.parse(rawBody) as {
    id: number
    order_number: number
    line_items: Array<{
      properties: Array<{ name: string; value: string }>
    }>
  }

  const bookingIdProp = order.line_items[0]?.properties.find(p => p.name === '_booking_id')
  if (!bookingIdProp) return c.json({ ok: true })

  const bookingRows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingIdProp.value))
    .limit(1)

  const booking = bookingRows[0]
  if (!booking || booking.status !== 'pending_payment') return c.json({ ok: true })

  await db
    .update(bookings)
    .set({
      status: 'confirmed',
      shopifyOrderId: String(order.id),
      shopifyOrderNumber: String(order.order_number),
      expiresAt: null
    })
    .where(eq(bookings.id, booking.id))

  const coachRows = await db
    .select({ coach: coaches, userEmail: users.email })
    .from(coaches)
    .innerJoin(users, eq(coaches.userId, users.id))
    .where(eq(coaches.id, booking.coachId))
    .limit(1)

  const coachRow = coachRows[0]
  if (!coachRow) return c.json({ ok: true })

  let when = ''
  let location = coachRow.coach.city
  let priceNzd = coachRow.coach.privateRateNzd

  if (booking.bookingType === 'private' && booking.lessonDate && booking.startTime) {
    const d = new Date(booking.lessonDate)
    const dayName = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    const endH = String(Number(booking.startTime.split(':')[0]) + 1).padStart(2, '0')
    when = `${dayName}, ${booking.startTime.slice(0, 5)} – ${endH}:${booking.startTime.split(':')[1]}`
  } else if (booking.groupLessonId) {
    const lessonRows = await db
      .select()
      .from(groupLessons)
      .where(eq(groupLessons.id, booking.groupLessonId))
      .limit(1)
    const lesson = lessonRows[0]
    if (lesson) {
      const d = new Date(lesson.startsAt)
      when = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
      location = lesson.locationName
      priceNzd = lesson.priceNzd

      const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookings)
        .where(and(eq(bookings.groupLessonId, lesson.id), eq(bookings.status, 'confirmed')))
      if ((countResult[0]?.count ?? 0) >= lesson.maxParticipants) {
        await db.update(groupLessons).set({ status: 'full' }).where(eq(groupLessons.id, lesson.id))
      }
    }
  }

  await Promise.allSettled([
    sendBookingConfirmation({
      parentEmail: booking.parentEmail,
      parentName: booking.parentName,
      coachName: coachRow.coach.name,
      childName: booking.childName,
      when,
      location
    }),
    sendCoachNewBooking({
      coachEmail: coachRow.userEmail,
      coachName: coachRow.coach.name,
      childName: booking.childName,
      childAge: booking.childAge,
      parentName: booking.parentName,
      parentEmail: booking.parentEmail,
      when,
      notes: booking.notes
    }),
    sendAdminOrderNotification({
      adminEmail: process.env.ADMIN_EMAIL!,
      coachName: coachRow.coach.name,
      childName: booking.childName,
      childAge: booking.childAge,
      parentName: booking.parentName,
      parentEmail: booking.parentEmail,
      bookingType: booking.bookingType,
      when,
      location,
      priceNzd,
      shopifyOrderNumber: String(order.order_number)
    })
  ])

  return c.json({ ok: true })
})

export default router
