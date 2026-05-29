import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, groupLessons } from '../db/schema.js'

const router = new Hono()

router.get('/', async (c) => {
  const city = c.req.query('city')

  const conditions = [eq(coaches.isActive, true)]
  if (city) conditions.push(eq(coaches.city, city))

  const rows = await db
    .select()
    .from(coaches)
    .where(and(...conditions))
    .orderBy(coaches.name)

  return c.json(rows)
})

router.get('/:id', async (c) => {
  const id = c.req.param('id')

  const coachRows = await db
    .select()
    .from(coaches)
    .where(and(eq(coaches.id, id), eq(coaches.isActive, true)))
    .limit(1)

  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)

  const upcomingLessons = await db
    .select()
    .from(groupLessons)
    .where(
      and(
        eq(groupLessons.coachId, id),
        eq(groupLessons.status, 'open')
      )
    )
    .orderBy(groupLessons.startsAt)

  return c.json({ ...coachRows[0], groupLessons: upcomingLessons })
})

export default router
