import { Hono } from 'hono'
import { and, eq, sql } from 'drizzle-orm'
import { randomBytes } from 'crypto'
import { db } from '../db/index.js'
import { coaches, skateparks, friendGroupRequests, friendGroupSignups } from '../db/schema.js'

const router = new Hono()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^\d{2}:\d{2}$/
const SHARE_CODE_RE = /^[a-f0-9]{12}$/

router.post('/', async (c) => {
  let body: {
    coachId: string
    skateparkId?: string
    preferredDate: string
    preferredTime: string
    parentName: string
    parentEmail: string
    childName: string
    childAge?: number
    notes?: string
  }

  // Fix 1 — wrap body parsing in try/catch
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.coachId || !body.preferredDate || !body.preferredTime || !body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'coachId, preferredDate, preferredTime, parentName, parentEmail, childName are required' }, 400)
  }

  // Fix 2 — email format validation
  if (!EMAIL_RE.test(body.parentEmail)) {
    return c.json({ error: 'parentEmail is not a valid email address' }, 400)
  }

  // Fix 3 — childAge range validation
  if (body.childAge !== undefined && (body.childAge < 3 || body.childAge > 18)) {
    return c.json({ error: 'childAge must be between 3 and 18' }, 400)
  }

  // Fix 7 — date/time format validation
  if (!DATE_RE.test(body.preferredDate)) {
    return c.json({ error: 'preferredDate must be in YYYY-MM-DD format' }, 400)
  }
  if (!TIME_RE.test(body.preferredTime)) {
    return c.json({ error: 'preferredTime must be in HH:MM format' }, 400)
  }

  const coachRows = await db.select().from(coaches)
    .where(and(eq(coaches.id, body.coachId), eq(coaches.isActive, true))).limit(1)
  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)

  // Fix 4 — validate skateparkId belongs to the coach
  if (body.skateparkId) {
    const parkRows = await db.select({ coachId: skateparks.coachId })
      .from(skateparks)
      .where(eq(skateparks.id, body.skateparkId))
      .limit(1)
    if (!parkRows[0] || parkRows[0].coachId !== body.coachId) {
      return c.json({ error: 'skateparkId does not belong to this coach' }, 400)
    }
  }

  const shareCode = randomBytes(6).toString('hex')

  // Fix 5 — wrap the two inserts in a transaction
  const result = await db.transaction(async (tx) => {
    const [request] = await tx.insert(friendGroupRequests).values({
      coachId: body.coachId,
      skateparkId: body.skateparkId ?? null,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      shareCode
    }).returning({ id: friendGroupRequests.id, shareCode: friendGroupRequests.shareCode })

    await tx.insert(friendGroupSignups).values({
      requestId: request.id,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      childName: body.childName,
      childAge: body.childAge ?? null,
      notes: body.notes ?? null
    })

    return request
  })

  return c.json({ id: result.id, shareCode: result.shareCode }, 201)
})

router.get('/:shareCode', async (c) => {
  const shareCode = c.req.param('shareCode')

  // Fix 6 — shareCode format guard
  if (!SHARE_CODE_RE.test(shareCode)) return c.json({ error: 'Not found' }, 404)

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

  // Fix 6 — shareCode format guard
  if (!SHARE_CODE_RE.test(shareCode)) return c.json({ error: 'Not found' }, 404)

  const requestRows = await db.select({ id: friendGroupRequests.id, status: friendGroupRequests.status })
    .from(friendGroupRequests)
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)
  if (requestRows[0].status !== 'pending') return c.json({ error: 'This request is no longer accepting signups' }, 409)

  let body: {
    parentName: string
    parentEmail: string
    childName: string
    childAge?: number
    notes?: string
  }

  // Fix 1 — wrap body parsing in try/catch
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'parentName, parentEmail, childName are required' }, 400)
  }

  // Fix 2 — email format validation
  if (!EMAIL_RE.test(body.parentEmail)) {
    return c.json({ error: 'parentEmail is not a valid email address' }, 400)
  }

  // Fix 3 — childAge range validation
  if (body.childAge !== undefined && (body.childAge < 3 || body.childAge > 18)) {
    return c.json({ error: 'childAge must be between 3 and 18' }, 400)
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
