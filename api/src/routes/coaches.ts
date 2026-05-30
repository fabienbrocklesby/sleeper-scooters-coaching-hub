import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'
import { getTableColumns } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, groupLessons, coachSkateparks, skateparks } from '../db/schema.js'

// Exclude address from all public responses
const { address: _addr, ...publicCoachColumns } = getTableColumns(coaches)

const router = new Hono()

router.get('/', async (c) => {
  const city = c.req.query('city')

  const conditions = [eq(coaches.isActive, true)]
  if (city) conditions.push(eq(coaches.city, city))

  const rows = await db
    .select(publicCoachColumns)
    .from(coaches)
    .where(and(...conditions))
    .orderBy(coaches.name)

  return c.json(rows)
})

router.get('/:id', async (c) => {
  const id = c.req.param('id')

  const coachRows = await db
    .select(publicCoachColumns)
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

  const coachParks = await db
    .select({ id: skateparks.id, name: skateparks.name, city: skateparks.city })
    .from(coachSkateparks)
    .innerJoin(skateparks, eq(coachSkateparks.skateparkId, skateparks.id))
    .where(eq(coachSkateparks.coachId, id))

  return c.json({ ...coachRows[0], groupLessons: upcomingLessons, skateparks: coachParks })
})

export default router
