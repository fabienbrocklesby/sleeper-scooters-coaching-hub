import { Hono } from 'hono'
import { and, eq, sql } from 'drizzle-orm'
import { randomBytes } from 'crypto'
import { db } from '../db/index.js'
import { coaches, skateparks, friendGroupRequests, friendGroupSignups } from '../db/schema.js'

const router = new Hono()

router.post('/', async (c) => {
  const body = await c.req.json<{
    coachId: string
    skateparkId?: string
    preferredDate: string
    preferredTime: string
    parentName: string
    parentEmail: string
    childName: string
    childAge?: number
    notes?: string
  }>()

  if (!body.coachId || !body.preferredDate || !body.preferredTime || !body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'coachId, preferredDate, preferredTime, parentName, parentEmail, childName are required' }, 400)
  }

  const coachRows = await db.select().from(coaches)
    .where(and(eq(coaches.id, body.coachId), eq(coaches.isActive, true))).limit(1)
  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)

  const shareCode = randomBytes(6).toString('hex')

  const [request] = await db.insert(friendGroupRequests).values({
    coachId: body.coachId,
    skateparkId: body.skateparkId ?? null,
    preferredDate: body.preferredDate,
    preferredTime: body.preferredTime,
    shareCode
  }).returning({ id: friendGroupRequests.id, shareCode: friendGroupRequests.shareCode })

  await db.insert(friendGroupSignups).values({
    requestId: request.id,
    parentName: body.parentName,
    parentEmail: body.parentEmail,
    childName: body.childName,
    childAge: body.childAge ?? null,
    notes: body.notes ?? null
  })

  return c.json({ id: request.id, shareCode: request.shareCode }, 201)
})

router.get('/:shareCode', async (c) => {
  const shareCode = c.req.param('shareCode')

  const rows = await db
    .select({
      id: friendGroupRequests.id,
      coachId: friendGroupRequests.coachId,
      coachName: coaches.name,
      city: coaches.city,
      minParticipants: coaches.friendGroupMinParticipants,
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
    .innerJoin(coaches, eq(friendGroupRequests.coachId, coaches.id))
    .leftJoin(skateparks, eq(friendGroupRequests.skateparkId, skateparks.id))
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!rows[0]) return c.json({ error: 'Request not found' }, 404)

  const countResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, rows[0].id))

  return c.json({ ...rows[0], signupCount: countResult[0]?.count ?? 0 })
})

router.post('/:shareCode/signup', async (c) => {
  const shareCode = c.req.param('shareCode')

  const requestRows = await db.select({ id: friendGroupRequests.id, status: friendGroupRequests.status })
    .from(friendGroupRequests)
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)
  if (requestRows[0].status !== 'pending') return c.json({ error: 'This request is no longer accepting signups' }, 409)

  const body = await c.req.json<{
    parentName: string
    parentEmail: string
    childName: string
    childAge?: number
    notes?: string
  }>()

  if (!body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'parentName, parentEmail, childName are required' }, 400)
  }

  const [signup] = await db.insert(friendGroupSignups).values({
    requestId: requestRows[0].id,
    parentName: body.parentName,
    parentEmail: body.parentEmail,
    childName: body.childName,
    childAge: body.childAge ?? null,
    notes: body.notes ?? null
  }).returning({ id: friendGroupSignups.id })

  return c.json({ id: signup.id }, 201)
})

export default router
