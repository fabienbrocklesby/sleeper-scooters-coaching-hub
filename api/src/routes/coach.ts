import { Hono } from 'hono'
import { and, eq, desc, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, availabilitySlots, bookings, groupLessons, skateparks, coachSkateparkExclusions, friendGroupRequests, friendGroupSignups, users } from '../db/schema.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { sendCancellationEmail, sendFriendGroupApproved } from '../services/email.js'
import { createDraftOrder } from '../services/shopify.js'
import type { AppVariables } from '../lib/types.js'

const router = new Hono<{ Variables: AppVariables }>()
router.use('*', requireAuth, requireRole('coach'))

async function getCoachForUser(userId: string) {
  const rows = await db.select().from(coaches).where(eq(coaches.userId, userId)).limit(1)
  return rows[0] ?? null
}

router.get('/me', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  return c.json(coach)
})

router.put('/me', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const { bio, photoUrl, instagram, specialties, groupMaxParticipants, bookingWindowMinDays, bookingWindowMaxDays, friendGroupMinParticipants } = await c.req.json<{
    bio?: string; photoUrl?: string; instagram?: string; specialties?: string[]
    groupMaxParticipants?: number; bookingWindowMinDays?: number; bookingWindowMaxDays?: number
    friendGroupMinParticipants?: number
  }>()
  const maxP = groupMaxParticipants !== undefined
    ? Math.min(Math.max(1, Math.round(groupMaxParticipants)), 8)
    : undefined
  const minDays = bookingWindowMinDays !== undefined
    ? Math.min(Math.max(1, Math.round(bookingWindowMinDays)), 365)
    : undefined
  const maxDays = bookingWindowMaxDays !== undefined
    ? Math.min(Math.max(1, Math.round(bookingWindowMaxDays)), 365)
    : undefined
  const minGroupSize = friendGroupMinParticipants !== undefined
    ? Math.min(Math.max(1, Math.round(friendGroupMinParticipants)), 8)
    : undefined
  await db.update(coaches)
    .set({
      bio,
      photoUrl,
      instagram,
      specialties: specialties ?? coach.specialties,
      ...(maxP !== undefined ? { groupMaxParticipants: maxP } : {}),
      ...(minDays !== undefined ? { bookingWindowMinDays: minDays } : {}),
      ...(maxDays !== undefined ? { bookingWindowMaxDays: maxDays } : {}),
      ...(minGroupSize !== undefined ? { friendGroupMinParticipants: minGroupSize } : {})
    })
    .where(eq(coaches.id, coach.id))
  return c.json({ ok: true })
})

router.get('/skateparks', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const [parks, exclusions] = await Promise.all([
    db.select().from(skateparks).where(eq(skateparks.coachId, coach.id)).orderBy(skateparks.name),
    db.select({ dayOfWeek: coachSkateparkExclusions.dayOfWeek, skateparkId: coachSkateparkExclusions.skateparkId })
      .from(coachSkateparkExclusions).where(eq(coachSkateparkExclusions.coachId, coach.id))
  ])
  return c.json({ parks, exclusions })
})

router.post('/skateparks', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const body = await c.req.json<{ name: string }>()
  if (!body.name?.trim()) return c.json({ error: 'name is required' }, 400)
  const [park] = await db.insert(skateparks).values({ coachId: coach.id, name: body.name.trim() }).returning()
  return c.json(park, 201)
})

router.delete('/skateparks/:id', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const parkId = c.req.param('id')
  const rows = await db.select().from(skateparks).where(and(eq(skateparks.id, parkId), eq(skateparks.coachId, coach.id))).limit(1)
  if (!rows[0]) return c.json({ error: 'Park not found' }, 404)
  await db.delete(skateparks).where(eq(skateparks.id, parkId))
  return c.json({ ok: true })
})

router.put('/skatepark-exclusions', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const body = await c.req.json<{ exclusions: { dayOfWeek: number; skateparkId: string }[] }>()
  await db.delete(coachSkateparkExclusions).where(eq(coachSkateparkExclusions.coachId, coach.id))
  if (body.exclusions.length > 0) {
    await db.insert(coachSkateparkExclusions).values(
      body.exclusions.map(e => ({ coachId: coach.id, dayOfWeek: e.dayOfWeek, skateparkId: e.skateparkId }))
    )
  }
  return c.json({ ok: true })
})

router.get('/bookings', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const status = c.req.query('status')
  const conditions = [eq(bookings.coachId, coach.id)]
  if (status) conditions.push(eq(bookings.status, status))
  const rows = await db.select().from(bookings)
    .where(and(...conditions))
    .orderBy(desc(bookings.lessonDate), desc(bookings.startTime))
  return c.json(rows)
})

router.get('/availability', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const slots = await db.select().from(availabilitySlots)
    .where(eq(availabilitySlots.coachId, coach.id))
    .orderBy(availabilitySlots.dayOfWeek, availabilitySlots.startTime)
  return c.json(slots)
})

router.put('/availability', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const { slots } = await c.req.json<{
    slots: Array<{ dayOfWeek: number; startTime: string; endTime: string }>
  }>()
  await db.delete(availabilitySlots).where(eq(availabilitySlots.coachId, coach.id))
  if (slots.length > 0) {
    await db.insert(availabilitySlots).values(slots.map(s => ({ coachId: coach.id, ...s })))
  }
  return c.json({ ok: true })
})

router.get('/lessons', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const rows = await db.select().from(groupLessons)
    .where(eq(groupLessons.coachId, coach.id))
    .orderBy(desc(groupLessons.startsAt))
  return c.json(rows)
})

router.post('/lessons', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const body = await c.req.json<{
    title: string; description?: string; locationName: string; city: string
    startsAt: string; durationMinutes?: number; maxParticipants: number
  }>()
  const inserted = await db.insert(groupLessons).values({
    coachId: coach.id,
    title: body.title,
    description: body.description ?? null,
    locationName: body.locationName,
    city: body.city,
    startsAt: new Date(body.startsAt),
    durationMinutes: body.durationMinutes ?? 60,
    maxParticipants: body.maxParticipants,
    priceNzd: coach.groupRateNzd
  }).returning()
  return c.json(inserted[0], 201)
})

router.put('/lessons/:id', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const lessonId = c.req.param('id')
  const rows = await db.select().from(groupLessons)
    .where(and(eq(groupLessons.id, lessonId), eq(groupLessons.coachId, coach.id))).limit(1)
  if (!rows[0]) return c.json({ error: 'Lesson not found' }, 404)
  const body = await c.req.json<Partial<{
    title: string; description: string; locationName: string
    city: string; startsAt: string; maxParticipants: number
  }>>()
  await db.update(groupLessons).set({
    ...body,
    startsAt: body.startsAt ? new Date(body.startsAt) : undefined
  }).where(eq(groupLessons.id, lessonId))
  return c.json({ ok: true })
})

router.delete('/lessons/:id', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const lessonId = c.req.param('id')
  const lessonRows = await db.select().from(groupLessons)
    .where(and(eq(groupLessons.id, lessonId), eq(groupLessons.coachId, coach.id))).limit(1)
  if (!lessonRows[0]) return c.json({ error: 'Lesson not found' }, 404)
  await db.update(groupLessons).set({ status: 'cancelled' }).where(eq(groupLessons.id, lessonId))
  const confirmed = await db.select().from(bookings)
    .where(and(eq(bookings.groupLessonId, lessonId), eq(bookings.status, 'confirmed')))
  const lesson = lessonRows[0]
  const d = new Date(lesson.startsAt)
  const when = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
  await Promise.allSettled(confirmed.map(b => sendCancellationEmail({
    parentEmail: b.parentEmail, parentName: b.parentName,
    childName: b.childName, when, coachName: coach.name
  })))
  return c.json({ ok: true })
})

router.get('/friend-group-requests', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const requests = await db
    .select({
      id: friendGroupRequests.id,
      coachId: friendGroupRequests.coachId,
      skateparkId: friendGroupRequests.skateparkId,
      skateparkName: skateparks.name,
      preferredDate: friendGroupRequests.preferredDate,
      preferredTime: friendGroupRequests.preferredTime,
      shareCode: friendGroupRequests.shareCode,
      status: friendGroupRequests.status,
      groupLessonId: friendGroupRequests.groupLessonId,
      createdAt: friendGroupRequests.createdAt
    })
    .from(friendGroupRequests)
    .leftJoin(skateparks, eq(friendGroupRequests.skateparkId, skateparks.id))
    .where(eq(friendGroupRequests.coachId, coach.id))
    .orderBy(desc(friendGroupRequests.createdAt))

  const withCounts = await Promise.all(requests.map(async (r) => {
    const countResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(friendGroupSignups)
      .where(eq(friendGroupSignups.requestId, r.id))
    return { ...r, signupCount: countResult[0]?.count ?? 0, minParticipants: coach.friendGroupMinParticipants }
  }))

  return c.json(withCounts)
})

router.get('/friend-group-requests/:id/signups', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const requestId = c.req.param('id')
  const requestRows = await db.select({ id: friendGroupRequests.id })
    .from(friendGroupRequests)
    .where(and(eq(friendGroupRequests.id, requestId), eq(friendGroupRequests.coachId, coach.id)))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)

  const signups = await db
    .select({
      id: friendGroupSignups.id,
      parentName: friendGroupSignups.parentName,
      parentEmail: friendGroupSignups.parentEmail,
      childName: friendGroupSignups.childName,
      childAge: friendGroupSignups.childAge,
      notes: friendGroupSignups.notes,
      createdAt: friendGroupSignups.createdAt,
    })
    .from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, requestId))
    .orderBy(friendGroupSignups.createdAt)

  return c.json(signups)
})

router.post('/friend-group-requests/:id/approve', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const requestId = c.req.param('id')
  const requestRows = await db.select().from(friendGroupRequests)
    .where(and(eq(friendGroupRequests.id, requestId), eq(friendGroupRequests.coachId, coach.id)))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)
  if (requestRows[0].status !== 'pending') return c.json({ error: 'Request is not pending' }, 400)

  const req = requestRows[0]
  let locationName = coach.city
  if (req.skateparkId) {
    const parkRows = await db.select({ name: skateparks.name }).from(skateparks)
      .where(eq(skateparks.id, req.skateparkId)).limit(1)
    if (parkRows[0]) locationName = parkRows[0].name
  }

  const startsAt = new Date(`${req.preferredDate}T${req.preferredTime.slice(0, 5)}:00Z`)

  // Atomically approve and create the private group lesson
  const result = await db.transaction(async (tx) => {
    const claimed = await tx.update(friendGroupRequests)
      .set({ status: 'approved' })
      .where(and(eq(friendGroupRequests.id, requestId), eq(friendGroupRequests.status, 'pending')))
      .returning({ id: friendGroupRequests.id })
    if (!claimed[0]) return null

    const [lesson] = await tx.insert(groupLessons).values({
      coachId: coach.id,
      friendGroupRequestId: req.id,
      lessonType: 'friend_group',
      title: 'Friend Group Session',
      description: null,
      locationName,
      city: coach.city,
      startsAt,
      durationMinutes: 60,
      maxParticipants: coach.groupMaxParticipants,
      priceNzd: coach.groupRateNzd,
      status: 'friend_group' // private: not shown publicly, not bookable via public API
    }).returning({ id: groupLessons.id })

    await tx.update(friendGroupRequests)
      .set({ groupLessonId: lesson.id })
      .where(eq(friendGroupRequests.id, requestId))

    return lesson
  })

  if (!result) return c.json({ error: 'Request is not pending' }, 400)

  const when = startsAt.toLocaleDateString('en-NZ', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })

  const signups = await db.select().from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, requestId))

  // Create a booking + Shopify draft order for each signup and email them their invoice
  const PAYMENT_HOURS = 48
  const expiresAt = new Date(Date.now() + PAYMENT_HOURS * 60 * 60 * 1000)
  const deadlineStr = expiresAt.toLocaleDateString('en-NZ', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  })

  await Promise.allSettled(signups.map(async (signup) => {
    try {
      const childInfo = signup.childAge
        ? `${signup.childName} (age ${signup.childAge})`
        : signup.childName

      const [booking] = await db.insert(bookings).values({
        coachId: coach.id,
        groupLessonId: result.id,
        bookingType: 'group',
        parentName: signup.parentName,
        parentEmail: signup.parentEmail,
        parentPhone: signup.parentPhone ?? null,
        childName: signup.childName,
        childAge: signup.childAge ?? null,
        status: 'pending_payment',
        expiresAt
      }).returning({ id: bookings.id })

      const { invoiceUrl, draftOrderId } = await createDraftOrder({
        coachName: coach.name,
        priceNzd: coach.groupRateNzd,
        bookingId: booking.id,
        when,
        childInfo,
        location: locationName
      })

      await Promise.all([
        db.update(bookings).set({ shopifyDraftOrderId: draftOrderId }).where(eq(bookings.id, booking.id)),
        db.update(friendGroupSignups).set({ bookingId: booking.id }).where(eq(friendGroupSignups.id, signup.id))
      ])

      await sendFriendGroupApproved({
        parentEmail: signup.parentEmail,
        parentName: signup.parentName,
        childName: signup.childName,
        coachName: coach.name,
        when,
        location: locationName,
        invoiceUrl,
        deadline: deadlineStr
      })
    } catch (err) {
      console.error(`Failed to create booking/send email for signup ${signup.id}:`, err)
    }
  }))

  return c.json({ groupLessonId: result.id })
})

router.post('/friend-group-requests/:id/reject', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const requestId = c.req.param('id')
  const requestRows = await db.select({ id: friendGroupRequests.id, status: friendGroupRequests.status })
    .from(friendGroupRequests)
    .where(and(eq(friendGroupRequests.id, requestId), eq(friendGroupRequests.coachId, coach.id)))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)
  if (requestRows[0].status !== 'pending') return c.json({ error: 'Request is not pending' }, 400)

  await db.update(friendGroupRequests)
    .set({ status: 'rejected' })
    .where(eq(friendGroupRequests.id, requestId))

  return c.json({ ok: true })
})

export default router
