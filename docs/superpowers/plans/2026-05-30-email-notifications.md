# Email Notifications Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two missing notification types (friend group approval fan-out, admin order alert), add a "Manage Bookings" button to the coach email, and improve all email templates to be on-brand and DRY.

**Architecture:** All changes are backend-only in `api/`. The email service (`email.ts`) gets two new exported functions and shared inline helpers (`layout`, `btn`) to eliminate duplicated styles across templates. Wiring is added in two route files. One new env var (`ADMIN_EMAIL`) is added.

**Tech Stack:** Hono, Drizzle ORM, Resend, Vitest, TypeScript (ESM)

---

## File Map

| File | Change |
|---|---|
| `api/src/services/email.ts` | Rewrite: add `layout()` + `btn()` helpers; redesign all 3 existing templates; add `sendFriendGroupApproved` + `sendAdminOrderNotification` |
| `api/src/routes/webhooks.ts` | Switch `Promise.all` to `Promise.allSettled`; import + call `sendAdminOrderNotification` |
| `api/src/routes/coach.ts` | Import `sendFriendGroupApproved`; fetch signups after approve; fan-out emails with `Promise.allSettled` |
| `api/src/index.ts` | Add `ADMIN_EMAIL` to `alwaysRequired` |
| `api/.env.example` | Add `ADMIN_EMAIL` example |
| `api/tests/email.test.ts` | New: unit tests for all 5 send functions using a mocked Resend client |

---

## Task 1: Add `ADMIN_EMAIL` env var

**Files:**
- Modify: `api/src/index.ts:18`
- Modify: `api/.env.example`

- [ ] **Step 1: Update `alwaysRequired` in `index.ts`**

Replace line 18 in `api/src/index.ts`:

```typescript
const alwaysRequired = ['DATABASE_URL', 'JWT_SECRET', 'WEB_ORIGIN', 'RESEND_API_KEY', 'RESEND_FROM', 'ADMIN_EMAIL'] as const
```

- [ ] **Step 2: Add example to `.env.example`**

Append after the `RESEND_FROM` line in `api/.env.example`:

```
ADMIN_EMAIL=admin@sleeperscooters.co.nz
```

- [ ] **Step 3: Commit**

```bash
git add api/src/index.ts api/.env.example
git commit -m "feat: add ADMIN_EMAIL required env var"
```

---

## Task 2: Rewrite `email.ts` with helpers and new functions

**Files:**
- Modify: `api/src/services/email.ts`
- Create: `api/tests/email.test.ts`

### Step 2a: Write failing tests first

- [ ] **Step 1: Create `api/tests/email.test.ts`**

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'

process.env.RESEND_API_KEY = 're_test'
process.env.RESEND_FROM = 'noreply@test.com'
process.env.WEB_ORIGIN = 'https://test.example.com'
process.env.ADMIN_EMAIL = 'admin@test.com'

const mockSend = vi.fn().mockResolvedValue({ data: { id: 'test_id' }, error: null })
vi.mock('resend', () => ({
  Resend: vi.fn(() => ({ emails: { send: mockSend } }))
}))

const {
  sendBookingConfirmation,
  sendCoachNewBooking,
  sendCancellationEmail,
  sendFriendGroupApproved,
  sendAdminOrderNotification
} = await import('../src/services/email.js')

describe('email service', () => {
  beforeEach(() => { mockSend.mockClear() })

  it('sendBookingConfirmation sends to parent with child and location', async () => {
    await sendBookingConfirmation({
      parentEmail: 'parent@test.com',
      parentName: 'Jane Smith',
      coachName: 'Mike',
      childName: 'Tom',
      when: 'Monday 9 June, 10:00 – 11:00',
      location: 'Riverside Skatepark'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('Tom')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('Riverside Skatepark')
  })

  it('sendCoachNewBooking sends to coach with Manage Bookings button', async () => {
    await sendCoachNewBooking({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: 8,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      when: 'Monday 9 June, 10:00 – 11:00',
      notes: null
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('coach@test.com')
    expect(call.html).toContain('https://test.example.com/coach')
    expect(call.html).toContain('Manage Bookings')
    expect(call.html).toContain('Tom (age 8)')
  })

  it('sendCoachNewBooking omits age when not provided', async () => {
    await sendCoachNewBooking({
      coachEmail: 'coach@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: null,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      when: 'Monday 9 June, 10:00 – 11:00',
      notes: null
    })
    const call = mockSend.mock.calls[0][0]
    expect(call.html).toContain('Tom')
    expect(call.html).not.toContain('age')
  })

  it('sendFriendGroupApproved sends to signup with Book Your Spot button linking to coach page', async () => {
    await sendFriendGroupApproved({
      parentEmail: 'parent@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      coachName: 'Mike',
      when: 'Monday 9 June, 10:00',
      location: 'Riverside Skatepark',
      coachId: 'coach-uuid-123'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('https://test.example.com/coaches/coach-uuid-123')
    expect(call.html).toContain('Book Your Spot')
    expect(call.html).toContain('approved')
  })

  it('sendAdminOrderNotification sends to admin with booking details and View Bookings button', async () => {
    await sendAdminOrderNotification({
      adminEmail: 'admin@test.com',
      coachName: 'Mike',
      childName: 'Tom',
      childAge: 8,
      parentName: 'Jane',
      parentEmail: 'parent@test.com',
      bookingType: 'private',
      when: 'Monday 9 June, 10:00 – 11:00',
      location: 'Riverside Skatepark',
      priceNzd: 120,
      shopifyOrderNumber: '1001'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('admin@test.com')
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('#1001')
    expect(call.html).toContain('https://test.example.com/admin')
    expect(call.html).toContain('View Bookings')
    expect(call.html).toContain('$120')
  })

  it('sendCancellationEmail sends to parent with cancellation message', async () => {
    await sendCancellationEmail({
      parentEmail: 'parent@test.com',
      parentName: 'Jane',
      childName: 'Tom',
      when: 'Monday 9 June',
      coachName: 'Mike'
    })
    expect(mockSend).toHaveBeenCalledOnce()
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('parent@test.com')
    expect(call.html).toContain('cancelled')
    expect(call.html).toContain('Jane')
  })
})
```

- [ ] **Step 2: Run tests — expect failures on `sendFriendGroupApproved` and `sendAdminOrderNotification` (not yet exported)**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api && npm test -- email.test.ts
```

Expected: failures on `sendFriendGroupApproved` and `sendAdminOrderNotification` (not exported yet), other tests may pass or fail depending on current template content.

### Step 2b: Rewrite `email.ts`

- [ ] **Step 3: Replace the full contents of `api/src/services/email.ts`**

```typescript
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = process.env.RESEND_FROM!

function layout(body: string) {
  return `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;background:#f5f5f5;padding:32px 16px"><div style="background:#fff;border-radius:8px;padding:32px">${body}<p style="color:#888;font-size:12px;margin-top:32px;border-top:1px solid #eee;padding-top:16px">Sleeper Scooters Coaching — Nelson, NZ</p></div></div>`
}

function btn(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#FF4D00;color:#fff;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:600;margin:16px 0;font-size:15px">${label}</a>`
}

export async function sendBookingConfirmation(params: {
  parentEmail: string
  parentName: string
  coachName: string
  childName: string
  when: string
  location: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: "You're booked in — Sleeper Scooters Coaching",
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">You're booked in</h2>
      <p>Hey ${params.parentName},</p>
      <p>${params.childName}'s lesson with <strong>${params.coachName}</strong> is confirmed.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
      </table>
      <p>Wear comfortable clothes and bring water. See you out there.</p>
    `)
  })
}

export async function sendCoachNewBooking(params: {
  coachEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  when: string
  notes?: string | null
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  const manageUrl = `${process.env.WEB_ORIGIN}/coach`
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New lesson booked</h2>
      <p>Hey ${params.coachName}, you have a new booking.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">Student</td><td><strong>${params.childName}${ageStr}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        ${params.notes ? `<tr><td style="padding:6px 16px 6px 0;color:#888">Notes</td><td>${params.notes}</td></tr>` : ''}
      </table>
      ${btn(manageUrl, 'Manage Bookings')}
    `)
  })
}

export async function sendCancellationEmail(params: {
  parentEmail: string
  parentName: string
  childName: string
  when: string
  coachName: string
}) {
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: 'Your Sleeper Coaching lesson has been cancelled',
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Lesson cancelled</h2>
      <p>Hi ${params.parentName},</p>
      <p>Unfortunately the lesson for <strong>${params.childName}</strong> with ${params.coachName} on ${params.when} has been cancelled.</p>
      <p>If you paid, a refund will be processed via Shopify. For questions, reply to this email.</p>
    `)
  })
}

export async function sendFriendGroupApproved(params: {
  parentEmail: string
  parentName: string
  childName: string
  coachName: string
  when: string
  location: string
  coachId: string
}) {
  const bookUrl = `${process.env.WEB_ORIGIN}/coaches/${params.coachId}`
  await resend.emails.send({
    from: FROM,
    to: params.parentEmail,
    subject: 'Your friend group session is on — book your spot',
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">Your session is approved</h2>
      <p>Hey ${params.parentName},</p>
      <p>Great news — the friend group session for <strong>${params.childName}</strong> with <strong>${params.coachName}</strong> has been approved.</p>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:80px">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
      </table>
      <p>Head to the coach page and select the Group Sessions tab to complete your booking.</p>
      ${btn(bookUrl, 'Book Your Spot')}
    `)
  })
}

export async function sendAdminOrderNotification(params: {
  adminEmail: string
  coachName: string
  childName: string
  childAge?: number | null
  parentName: string
  parentEmail: string
  bookingType: string
  when: string
  location: string
  priceNzd: number
  shopifyOrderNumber: string
}) {
  const ageStr = params.childAge ? ` (age ${params.childAge})` : ''
  const adminUrl = `${process.env.WEB_ORIGIN}/admin`
  await resend.emails.send({
    from: FROM,
    to: params.adminEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: layout(`
      <h2 style="color:#FF4D00;margin-top:0">New booking confirmed</h2>
      <table style="margin:16px 0;border-collapse:collapse;width:100%">
        <tr><td style="padding:6px 16px 6px 0;color:#888;width:100px">Coach</td><td><strong>${params.coachName}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Student</td><td>${params.childName}${ageStr}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Type</td><td>${params.bookingType}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Where</td><td>${params.location}</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Price</td><td>$${params.priceNzd} NZD</td></tr>
        <tr><td style="padding:6px 16px 6px 0;color:#888">Order</td><td>#${params.shopifyOrderNumber}</td></tr>
      </table>
      ${btn(adminUrl, 'View Bookings')}
    `)
  })
}
```

- [ ] **Step 4: Run tests — all 6 should pass**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api && npm test -- email.test.ts
```

Expected: 6 passing tests.

- [ ] **Step 5: Run full test suite to confirm no regressions**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api && npm test
```

Expected: all existing tests still pass.

- [ ] **Step 6: Commit**

```bash
git add api/src/services/email.ts api/tests/email.test.ts
git commit -m "feat: rewrite email templates with layout/btn helpers, add sendFriendGroupApproved and sendAdminOrderNotification"
```

---

## Task 3: Wire admin notification in `webhooks.ts`

**Files:**
- Modify: `api/src/routes/webhooks.ts`

- [ ] **Step 1: Replace the full contents of `api/src/routes/webhooks.ts`**

```typescript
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
```

- [ ] **Step 2: Run full test suite**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api && npm test
```

Expected: all tests pass (the shopify webhook tests only test HMAC verification, not email sending).

- [ ] **Step 3: Commit**

```bash
git add api/src/routes/webhooks.ts
git commit -m "feat: add admin order notification on booking confirmed, switch to Promise.allSettled"
```

---

## Task 4: Wire friend group approval notification in `coach.ts`

**Files:**
- Modify: `api/src/routes/coach.ts`

Changes are in two places: the import line and the approve handler body (after the transaction).

- [ ] **Step 1: Update the email import at the top of `coach.ts`**

Find this line (line 6):
```typescript
import { sendCancellationEmail } from '../services/email.js'
```

Replace with:
```typescript
import { sendCancellationEmail, sendFriendGroupApproved } from '../services/email.js'
```

- [ ] **Step 2: Update the approve handler to fan-out notifications**

Find this block at the end of the approve handler (around line 287-288):

```typescript
  if (!result) return c.json({ error: 'Request is not pending' }, 400)
  return c.json({ groupLessonId: result })
```

Replace with:

```typescript
  if (!result) return c.json({ error: 'Request is not pending' }, 400)

  const signups = await db.select().from(friendGroupSignups)
    .where(eq(friendGroupSignups.requestId, requestId))

  const when = startsAt.toLocaleDateString('en-NZ', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  })

  await Promise.allSettled(signups.map(s => sendFriendGroupApproved({
    parentEmail: s.parentEmail,
    parentName: s.parentName,
    childName: s.childName,
    coachName: coach.name,
    when,
    location: locationName,
    coachId: coach.id
  })))

  return c.json({ groupLessonId: result })
```

- [ ] **Step 3: Run full test suite**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api && npm test
```

Expected: all tests pass.

- [ ] **Step 4: Commit**

```bash
git add api/src/routes/coach.ts
git commit -m "feat: notify all friend group signups by email when coach approves request"
```

---

## Task 5: Update ROADMAP.md

**Files:**
- Modify: `docs/superpowers/ROADMAP.md`

- [ ] **Step 1: Mark stage 5 complete in `docs/superpowers/ROADMAP.md`**

Find:
```markdown
- [ ] **5. Email notifications**
  - Coach: booking confirmation email with a "manage bookings" link button
  - Customer: friend group lesson accepted notification
  - Admin: order notification for every confirmed booking (like a Shopify order alert)
  - Improve all email templates (better HTML, on-brand)
  - Spec: TBD
  - Plan: TBD
```

Replace with:
```markdown
- [x] **5. Email notifications** ✅ DONE
  - Coach: booking confirmation email with a "manage bookings" link button
  - Customer: friend group lesson accepted notification
  - Admin: order notification for every confirmed booking (like a Shopify order alert)
  - Improve all email templates (better HTML, on-brand)
  - Spec: `docs/superpowers/specs/2026-05-30-email-notifications-design.md`
  - Plan: `docs/superpowers/plans/2026-05-30-email-notifications.md`
```

- [ ] **Step 2: Commit**

```bash
git add docs/superpowers/ROADMAP.md docs/superpowers/specs/2026-05-30-email-notifications-design.md docs/superpowers/plans/2026-05-30-email-notifications.md
git commit -m "docs: mark stage 5 email notifications complete in roadmap"
```
