import { Hono } from 'hono'
import { and, eq, gte, lte, desc } from 'drizzle-orm'
import bcrypt from 'bcrypt'
import { db } from '../db/index.js'
import { coaches, users, bookings, groupLessons, skateparks } from '../db/schema.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import type { AppVariables } from '../lib/types.js'

const router = new Hono<{ Variables: AppVariables }>()
router.use('*', requireAuth, requireRole('admin'))

router.get('/coaches', async (c) => {
  const rows = await db.select().from(coaches).orderBy(coaches.name)
  return c.json(rows)
})

router.post('/coaches', async (c) => {
  const body = await c.req.json<{
    name: string; bio?: string; photoUrl?: string; city: string
    instagram?: string; specialties?: string[]; privateRateNzd: number; groupRateNzd: number
    email: string; password: string
    address?: string | null
    latitude?: number | null; longitude?: number | null
  }>()
  const passwordHash = await bcrypt.hash(body.password, 12)
  const [user] = await db.insert(users).values({
    email: body.email, passwordHash, role: 'coach'
  }).returning()
  const [coach] = await db.insert(coaches).values({
    userId: user.id, name: body.name, bio: body.bio ?? null,
    photoUrl: body.photoUrl ?? null, city: body.city,
    instagram: body.instagram ?? null, specialties: body.specialties ?? [],
    privateRateNzd: body.privateRateNzd, groupRateNzd: body.groupRateNzd,
    address: body.address ?? null,
    latitude: body.latitude ?? null,
    longitude: body.longitude ?? null,
  }).returning()
  return c.json(coach, 201)
})

router.put('/coaches/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<Partial<{
    name: string; bio: string; photoUrl: string; city: string
    instagram: string; specialties: string[]
    privateRateNzd: number; groupRateNzd: number
    groupMaxParticipants: number
    isActive: boolean
    address: string | null
    latitude: number | null; longitude: number | null
  }>>()
  const update: Record<string, unknown> = {}
  if (body.name !== undefined) update.name = body.name
  if (body.bio !== undefined) update.bio = body.bio
  if (body.photoUrl !== undefined) update.photoUrl = body.photoUrl
  if (body.city !== undefined) update.city = body.city
  if (body.instagram !== undefined) update.instagram = body.instagram
  if (body.specialties !== undefined) update.specialties = body.specialties
  if (body.privateRateNzd !== undefined) update.privateRateNzd = body.privateRateNzd
  if (body.groupRateNzd !== undefined) update.groupRateNzd = body.groupRateNzd
  if (body.groupMaxParticipants !== undefined)
    update.groupMaxParticipants = Math.min(Math.max(1, Math.round(body.groupMaxParticipants)), 8)
  if (body.isActive !== undefined) update.isActive = body.isActive
  if (body.address !== undefined) update.address = body.address
  if (body.latitude !== undefined) update.latitude = body.latitude
  if (body.longitude !== undefined) update.longitude = body.longitude
  await db.update(coaches).set(update).where(eq(coaches.id, id))
  return c.json({ ok: true })
})

router.get('/bookings', async (c) => {
  const { status, coachId, from, to, type } = c.req.query() as Record<string, string | undefined>
  const conditions = []
  if (status) conditions.push(eq(bookings.status, status))
  if (coachId) conditions.push(eq(bookings.coachId, coachId))
  if (from) conditions.push(gte(bookings.createdAt, new Date(from)))
  if (to) conditions.push(lte(bookings.createdAt, new Date(to)))
  if (type) conditions.push(eq(bookings.bookingType, type))
  const rows = await db
    .select({ booking: bookings, coachName: coaches.name, skateparkName: skateparks.name })
    .from(bookings)
    .innerJoin(coaches, eq(bookings.coachId, coaches.id))
    .leftJoin(skateparks, eq(bookings.skateparkId, skateparks.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(bookings.createdAt))
  return c.json(rows.map(r => ({ ...r.booking, coachName: r.coachName, skateparkName: r.skateparkName ?? null })))
})

router.get('/skateparks', async (c) => {
  const rows = await db.select().from(skateparks).orderBy(skateparks.city, skateparks.name)
  return c.json(rows)
})

router.post('/skateparks', async (c) => {
  const body = await c.req.json<{ name: string; city: string }>()
  if (!body.name?.trim() || !body.city?.trim()) {
    return c.json({ error: 'name and city are required' }, 400)
  }
  const [park] = await db.insert(skateparks).values({
    name: body.name.trim(), city: body.city.trim()
  }).returning()
  return c.json(park, 201)
})

router.delete('/skateparks/:id', async (c) => {
  const id = c.req.param('id')
  await db.delete(skateparks).where(eq(skateparks.id, id))
  return c.json({ ok: true })
})

router.get('/lessons', async (c) => {
  const rows = await db
    .select({ lesson: groupLessons, coachName: coaches.name })
    .from(groupLessons)
    .innerJoin(coaches, eq(groupLessons.coachId, coaches.id))
    .orderBy(desc(groupLessons.startsAt))
  return c.json(rows.map(r => ({ ...r.lesson, coachName: r.coachName })))
})

export default router
