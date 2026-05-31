import { Hono } from 'hono'
import { and, eq, sql } from 'drizzle-orm'
import { randomBytes } from 'crypto'
import { db } from '../db/index.js'
import { coaches, skateparks, friendGroupRequests, friendGroupSignups, friendGroupInvites, groupLessons, bookings, users } from '../db/schema.js'
import {
  sendFriendGroupRequestConfirmation,
  sendFriendGroupRequestCoachNotification,
  sendFriendGroupRequestAdminNotification,
  sendFriendGroupSignupConfirmation,
  sendFriendGroupOrganizerNewSignup,
  sendFriendGroupInvite,
  sendFriendGroupApproved
} from '../services/email.js'
import { createDraftOrder } from '../services/shopify.js'

const router = new Hono()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^\d{2}:\d{2}$/
const SHARE_CODE_RE = /^[a-f0-9]{12}$/
const MANAGE_TOKEN_RE = /^[a-f0-9]{32}$/

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

router.post('/', async (c) => {
  let body: {
    coachId: string
    skateparkId?: string
    preferredDate: string
    preferredTime: string
    parentName: string
    parentEmail: string
    parentPhone?: string
    childName: string
    childAge?: number
    notes?: string
  }

  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.coachId || !body.preferredDate || !body.preferredTime || !body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'coachId, preferredDate, preferredTime, parentName, parentEmail, childName are required' }, 400)
  }

  if (!EMAIL_RE.test(body.parentEmail)) {
    return c.json({ error: 'parentEmail is not a valid email address' }, 400)
  }

  if (body.childAge !== undefined && (body.childAge < 3 || body.childAge > 18)) {
    return c.json({ error: 'childAge must be between 3 and 18' }, 400)
  }

  if (!DATE_RE.test(body.preferredDate)) {
    return c.json({ error: 'preferredDate must be in YYYY-MM-DD format' }, 400)
  }
  if (!TIME_RE.test(body.preferredTime)) {
    return c.json({ error: 'preferredTime must be in HH:MM format' }, 400)
  }

  const coachRows = await db
    .select({ coach: coaches, userEmail: users.email })
    .from(coaches)
    .innerJoin(users, eq(coaches.userId, users.id))
    .where(and(eq(coaches.id, body.coachId), eq(coaches.isActive, true)))
    .limit(1)
  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)
  const { coach, userEmail: coachEmail } = coachRows[0]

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
  const manageToken = randomBytes(16).toString('hex')

  const result = await db.transaction(async (tx) => {
    const [request] = await tx.insert(friendGroupRequests).values({
      coachId: body.coachId,
      skateparkId: body.skateparkId ?? null,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      shareCode,
      manageToken
    }).returning({ id: friendGroupRequests.id, shareCode: friendGroupRequests.shareCode, manageToken: friendGroupRequests.manageToken })

    await tx.insert(friendGroupSignups).values({
      requestId: request.id,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      parentPhone: body.parentPhone ?? null,
      childName: body.childName,
      childAge: body.childAge ?? null,
      notes: body.notes ?? null
    })

    return request
  })

  const shareUrl = `${process.env.WEB_ORIGIN}/request/${result.shareCode}`
  const manageUrl = `${process.env.WEB_ORIGIN}/request/${result.shareCode}/manage?token=${result.manageToken}`
  const coachManageUrl = `${process.env.WEB_ORIGIN}/coach`
  const dateStr = formatDate(body.preferredDate)

  await Promise.allSettled([
    sendFriendGroupRequestConfirmation({
      parentEmail: body.parentEmail,
      parentName: body.parentName,
      childName: body.childName,
      coachName: coach.name,
      preferredDate: dateStr,
      preferredTime: body.preferredTime,
      shareUrl,
      manageUrl
    }),
    sendFriendGroupRequestCoachNotification({
      coachEmail,
      coachName: coach.name,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      childName: body.childName,
      preferredDate: dateStr,
      preferredTime: body.preferredTime,
      manageUrl: coachManageUrl
    }),
    sendFriendGroupRequestAdminNotification({
      adminEmail: process.env.ADMIN_EMAIL!,
      coachName: coach.name,
      parentName: body.parentName,
      parentEmail: body.parentEmail,
      childName: body.childName,
      preferredDate: dateStr,
      preferredTime: body.preferredTime
    })
  ])

  return c.json({ id: result.id, shareCode: result.shareCode, manageToken: result.manageToken }, 201)
})

router.get('/:shareCode', async (c) => {
  const shareCode = c.req.param('shareCode')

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

router.get('/:shareCode/manage', async (c) => {
  const shareCode = c.req.param('shareCode')
  const token = c.req.query('token')

  if (!SHARE_CODE_RE.test(shareCode)) return c.json({ error: 'Not found' }, 404)
  if (!token || !MANAGE_TOKEN_RE.test(token)) return c.json({ error: 'Invalid or missing manage token' }, 403)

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
      manageToken: friendGroupRequests.manageToken,
      status: friendGroupRequests.status,
      groupLessonId: friendGroupRequests.groupLessonId,
      createdAt: friendGroupRequests.createdAt
    })
    .from(friendGroupRequests)
    .innerJoin(coaches, eq(friendGroupRequests.coachId, coaches.id))
    .leftJoin(skateparks, eq(friendGroupRequests.skateparkId, skateparks.id))
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!rows[0] || rows[0].manageToken !== token) return c.json({ error: 'Access denied' }, 403)

  const [signups, invites] = await Promise.all([
    db.select({
      id: friendGroupSignups.id,
      parentName: friendGroupSignups.parentName,
      childName: friendGroupSignups.childName,
      childAge: friendGroupSignups.childAge,
      bookingId: friendGroupSignups.bookingId,
      bookingStatus: bookings.status,
      createdAt: friendGroupSignups.createdAt
    })
      .from(friendGroupSignups)
      .leftJoin(bookings, eq(friendGroupSignups.bookingId, bookings.id))
      .where(eq(friendGroupSignups.requestId, rows[0].id))
      .orderBy(friendGroupSignups.createdAt),
    db.select({
      id: friendGroupInvites.id,
      email: friendGroupInvites.email,
      joinedAt: friendGroupInvites.joinedAt,
      createdAt: friendGroupInvites.createdAt
    })
      .from(friendGroupInvites)
      .where(eq(friendGroupInvites.requestId, rows[0].id))
      .orderBy(friendGroupInvites.createdAt)
  ])

  const { manageToken: _mt, ...requestData } = rows[0]
  return c.json({ ...requestData, signups, invites })
})

router.post('/:shareCode/signup', async (c) => {
  const shareCode = c.req.param('shareCode')

  if (!SHARE_CODE_RE.test(shareCode)) return c.json({ error: 'Not found' }, 404)

  const requestRows = await db
    .select({
      id: friendGroupRequests.id,
      status: friendGroupRequests.status,
      manageToken: friendGroupRequests.manageToken,
      coachId: friendGroupRequests.coachId,
      groupLessonId: friendGroupRequests.groupLessonId,
      preferredDate: friendGroupRequests.preferredDate,
      preferredTime: friendGroupRequests.preferredTime,
      minParticipants: coaches.friendGroupMinParticipants,
      coachName: coaches.name,
      coachGroupRateNzd: coaches.groupRateNzd,
      coachCity: coaches.city
    })
    .from(friendGroupRequests)
    .innerJoin(coaches, eq(friendGroupRequests.coachId, coaches.id))
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!requestRows[0]) return c.json({ error: 'Request not found' }, 404)
  if (requestRows[0].status === 'rejected') return c.json({ error: 'This request is no longer accepting signups' }, 409)

  let body: {
    parentName: string
    parentEmail: string
    parentPhone?: string
    childName: string
    childAge?: number
    notes?: string
  }

  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.parentName || !body.parentEmail || !body.childName) {
    return c.json({ error: 'parentName, parentEmail, childName are required' }, 400)
  }

  if (!EMAIL_RE.test(body.parentEmail)) {
    return c.json({ error: 'parentEmail is not a valid email address' }, 400)
  }

  if (body.childAge !== undefined && (body.childAge < 3 || body.childAge > 18)) {
    return c.json({ error: 'childAge must be between 3 and 18' }, 400)
  }

  const req = requestRows[0]

  const [signup] = await db.insert(friendGroupSignups).values({
    requestId: req.id,
    parentName: body.parentName,
    parentEmail: body.parentEmail,
    parentPhone: body.parentPhone ?? null,
    childName: body.childName,
    childAge: body.childAge ?? null,
    notes: body.notes ?? null
  }).returning({ id: friendGroupSignups.id })

  // Mark invite as joined if this email was invited
  await db.update(friendGroupInvites)
    .set({ joinedAt: new Date() })
    .where(and(
      eq(friendGroupInvites.requestId, req.id),
      eq(friendGroupInvites.email, body.parentEmail.toLowerCase())
    ))

  // Get the first signup to notify organizer (they created the request)
  const [organizer] = await db
    .select({ parentName: friendGroupSignups.parentName, parentEmail: friendGroupSignups.parentEmail })
    .from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, req.id))
    .orderBy(friendGroupSignups.createdAt)
    .limit(1)

  const signupCountResult = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, req.id))
  const signupCount = signupCountResult[0]?.count ?? 0

  const shareUrl = `${process.env.WEB_ORIGIN}/request/${shareCode}`
  const manageUrl = `${process.env.WEB_ORIGIN}/request/${shareCode}/manage?token=${req.manageToken}`
  const dateStr = formatDate(req.preferredDate)
  const timeDisplay = req.preferredTime.slice(0, 5)

  // If request is already approved, create a booking immediately and send payment email
  if (req.status === 'approved' && req.groupLessonId) {
    try {
      const lessonRows = await db.select({ startsAt: groupLessons.startsAt, locationName: groupLessons.locationName, priceNzd: groupLessons.priceNzd })
        .from(groupLessons).where(eq(groupLessons.id, req.groupLessonId)).limit(1)
      const lesson = lessonRows[0]

      if (lesson) {
        const PAYMENT_HOURS = 48
        const expiresAt = new Date(Date.now() + PAYMENT_HOURS * 60 * 60 * 1000)
        const when = new Date(lesson.startsAt).toLocaleDateString('en-NZ', {
          weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          hour: '2-digit', minute: '2-digit'
        })
        const deadlineStr = expiresAt.toLocaleDateString('en-NZ', {
          weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
        })
        const childInfo = body.childAge ? `${body.childName} (age ${body.childAge})` : body.childName

        const [booking] = await db.insert(bookings).values({
          coachId: req.coachId,
          groupLessonId: req.groupLessonId,
          bookingType: 'group',
          parentName: body.parentName,
          parentEmail: body.parentEmail,
          parentPhone: body.parentPhone ?? null,
          childName: body.childName,
          childAge: body.childAge ?? null,
          status: 'pending_payment',
          expiresAt
        }).returning({ id: bookings.id })

        const { invoiceUrl, draftOrderId } = await createDraftOrder({
          coachName: req.coachName,
          priceNzd: lesson.priceNzd,
          bookingId: booking.id,
          when,
          childInfo,
          location: lesson.locationName
        })

        await Promise.all([
          db.update(bookings).set({ shopifyDraftOrderId: draftOrderId }).where(eq(bookings.id, booking.id)),
          db.update(friendGroupSignups).set({ bookingId: booking.id }).where(eq(friendGroupSignups.id, signup.id))
        ])

        await sendFriendGroupApproved({
          parentEmail: body.parentEmail,
          parentName: body.parentName,
          childName: body.childName,
          coachName: req.coachName,
          when,
          location: lesson.locationName,
          invoiceUrl,
          deadline: deadlineStr
        })
      }
    } catch (err) {
      console.error('Failed to create booking for post-approval signup:', err)
    }
    return c.json({ id: signup.id }, 201)
  }

  // Request is pending — send confirmation + notify organizer
  const emails: Promise<unknown>[] = [
    sendFriendGroupSignupConfirmation({
      parentEmail: body.parentEmail,
      parentName: body.parentName,
      childName: body.childName,
      coachName: req.coachName,
      preferredDate: dateStr,
      preferredTime: timeDisplay,
      shareUrl
    })
  ]

  if (organizer && organizer.parentEmail !== body.parentEmail) {
    emails.push(sendFriendGroupOrganizerNewSignup({
      organizerEmail: organizer.parentEmail,
      organizerName: organizer.parentName,
      newMemberName: body.parentName,
      newChildName: body.childName,
      signupCount,
      minParticipants: req.minParticipants,
      manageUrl
    }))
  }

  await Promise.allSettled(emails)

  return c.json({ id: signup.id }, 201)
})

router.post('/:shareCode/invite', async (c) => {
  const shareCode = c.req.param('shareCode')

  if (!SHARE_CODE_RE.test(shareCode)) return c.json({ error: 'Not found' }, 404)

  let body: { emails: string[]; token: string }
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Invalid JSON body' }, 400)
  }

  if (!body.token || !MANAGE_TOKEN_RE.test(body.token)) {
    return c.json({ error: 'Invalid or missing manage token' }, 403)
  }

  if (!Array.isArray(body.emails) || body.emails.length === 0) {
    return c.json({ error: 'emails must be a non-empty array' }, 400)
  }

  if (body.emails.length > 20) {
    return c.json({ error: 'Maximum 20 invites at once' }, 400)
  }

  const requestRows = await db
    .select({
      id: friendGroupRequests.id,
      status: friendGroupRequests.status,
      manageToken: friendGroupRequests.manageToken,
      preferredDate: friendGroupRequests.preferredDate,
      preferredTime: friendGroupRequests.preferredTime,
      coachName: coaches.name,
      shareCode: friendGroupRequests.shareCode
    })
    .from(friendGroupRequests)
    .innerJoin(coaches, eq(friendGroupRequests.coachId, coaches.id))
    .where(eq(friendGroupRequests.shareCode, shareCode))
    .limit(1)

  if (!requestRows[0] || requestRows[0].manageToken !== body.token) {
    return c.json({ error: 'Access denied' }, 403)
  }

  if (requestRows[0].status !== 'pending') {
    return c.json({ error: 'This request is no longer accepting invites' }, 409)
  }

  const req = requestRows[0]

  // Get the organizer name from the first signup
  const [organizer] = await db
    .select({ parentName: friendGroupSignups.parentName })
    .from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, req.id))
    .orderBy(friendGroupSignups.createdAt)
    .limit(1)
  const organizerName = organizer?.parentName ?? 'Someone'

  const validEmails = body.emails
    .map(e => e.trim().toLowerCase())
    .filter(e => EMAIL_RE.test(e))

  if (validEmails.length === 0) {
    return c.json({ error: 'No valid email addresses provided' }, 400)
  }

  // Load existing invites and signups to avoid duplicates
  const [existingInvites, existingSignups] = await Promise.all([
    db.select({ email: friendGroupInvites.email })
      .from(friendGroupInvites)
      .where(eq(friendGroupInvites.requestId, req.id)),
    db.select({ parentEmail: friendGroupSignups.parentEmail })
      .from(friendGroupSignups)
      .where(eq(friendGroupSignups.requestId, req.id))
  ])

  const alreadyInvited = new Set(existingInvites.map(i => i.email))
  const alreadySignedUp = new Set(existingSignups.map(s => s.parentEmail.toLowerCase()))

  const toInvite = validEmails.filter(e => !alreadyInvited.has(e) && !alreadySignedUp.has(e))

  if (toInvite.length > 0) {
    await db.insert(friendGroupInvites).values(
      toInvite.map(email => ({ requestId: req.id, email }))
    )

    const shareUrl = `${process.env.WEB_ORIGIN}/request/${req.shareCode}`
    const dateStr = formatDate(req.preferredDate)

    await Promise.allSettled(
      toInvite.map(email => sendFriendGroupInvite({
        toEmail: email,
        organizerName,
        coachName: req.coachName,
        preferredDate: dateStr,
        preferredTime: req.preferredTime.slice(0, 5),
        shareUrl
      }))
    )
  }

  return c.json({
    sent: toInvite.length,
    skipped: validEmails.length - toInvite.length
  })
})

export default router
