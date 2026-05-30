import { Hono } from 'hono'
import { and, eq, gte, ne, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { groupLessons, coaches, bookings } from '../db/schema.js'

const router = new Hono()

router.get('/', async (c) => {
  const city = c.req.query('city')

  const conditions = [
    eq(groupLessons.status, 'open'),
    ne(groupLessons.lessonType, 'friend_group'),
    gte(groupLessons.startsAt, new Date())
  ]
  if (city) conditions.push(eq(groupLessons.city, city))

  const lessons = await db
    .select({
      id: groupLessons.id,
      coachId: groupLessons.coachId,
      coachName: coaches.name,
      title: groupLessons.title,
      description: groupLessons.description,
      locationName: groupLessons.locationName,
      city: groupLessons.city,
      startsAt: groupLessons.startsAt,
      durationMinutes: groupLessons.durationMinutes,
      maxParticipants: groupLessons.maxParticipants,
      priceNzd: groupLessons.priceNzd,
      status: groupLessons.status
    })
    .from(groupLessons)
    .innerJoin(coaches, eq(groupLessons.coachId, coaches.id))
    .where(and(...conditions))
    .orderBy(groupLessons.startsAt)

  const withCounts = await Promise.all(lessons.map(async lesson => {
    const countResult = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(bookings)
      .where(
        and(
          eq(bookings.groupLessonId, lesson.id),
          eq(bookings.status, 'confirmed')
        )
      )
    return { ...lesson, confirmedCount: countResult[0]?.count ?? 0 }
  }))

  return c.json(withCounts)
})

export default router
