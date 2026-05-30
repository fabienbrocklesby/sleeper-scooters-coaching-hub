import { Hono } from 'hono'
import { and, eq, desc, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, availabilitySlots, bookings, groupLessons, skateparks, coachSkateparkExclusions, friendGroupRequests, friendGroupSignups } from '../db/schema.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { sendCancellationEmail } from '../services/email.js'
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
  const { bio, photoUrl, instagram, specialties, groupMaxParticipants, bookingWindowMinDays, bookingWindowMaxDays } = await c.req.json<{
    bio?: string; photoUrl?: string; instagram?: string; specialties?: string[]
    groupMaxParticipants?: number; bookingWindowMinDays?: number; bookingWindowMaxDays?: number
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
  await db.update(coaches)
    .set({
      bio,
      photoUrl,
      instagram,
      specialties: specialties ?? coach.specialties,
      ...(maxP !== undefined ? { groupMaxParticipants: maxP } : {}),
      ...(minDays !== undefined ? { bookingWindowMinDays: minDays } : {}),
      ...(maxDays !== undefined ? { bookingWindowMaxDays: maxDays } : {})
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

export default router
