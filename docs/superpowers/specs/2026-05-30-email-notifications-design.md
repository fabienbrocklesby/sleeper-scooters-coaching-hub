# Email Notifications — Design Spec

**Stage 5 of the Sleeper Scooters Coaching Hub roadmap.**

---

## Goal

Three missing notification types, plus a full template refresh for all existing emails.

---

## What changes

### New: Admin order notification

Triggered in `webhooks.ts` when a Shopify payment confirms a booking. Sent to `ADMIN_EMAIL`.
Looks like a Shopify order alert: coach name, child, parent email, booking type, date/time, location, price, Shopify order number.

### New: Friend group approval notification

Triggered in `coach.ts` when a coach approves a friend group request. One email per signup in `friendGroupSignups` for the request. Each email tells the parent their request was approved and links to the coach page so they can book their spot.

### Updated: Coach new booking notification

Already exists. Add a "Manage Bookings" CTA button linking to `{WEB_ORIGIN}/coach`.

### Updated: All templates

All 4 send functions (`sendBookingConfirmation`, `sendCoachNewBooking`, `sendCancellationEmail`, `sendAdminOrderNotification`, `sendFriendGroupApproved`) use shared inline helpers `layout(body)` and `btn(href, label)` to keep styles consistent and DRY.

Brand: `#FF4D00` accent, `#111` text, `#888` muted, `#f5f5f5` background.

---

## New env var

`ADMIN_EMAIL` — destination for admin order notifications. Required in production, required in all environments (consistent with how `RESEND_FROM` is treated). Added to `alwaysRequired` in `index.ts` and to `.env.example`.

`WEB_ORIGIN` (already exists) is reused as the link base URL — no new env var needed.

---

## Link targets

| Email | CTA | URL |
|---|---|---|
| Coach new booking | Manage Bookings | `{WEB_ORIGIN}/coach` |
| Friend group approved (to each signup) | Book Your Spot | `{WEB_ORIGIN}/coaches/{coachId}` |
| Admin order notification | View Bookings | `{WEB_ORIGIN}/admin` |

---

## Reliability: `Promise.allSettled`

`webhooks.ts` currently uses `Promise.all` for the two send calls. With a third call added, any Resend failure would cause the webhook to 500 → Shopify retries → duplicate confirmations. Switch to `Promise.allSettled` and log failures (matching the pattern already used in `coach.ts:196` for cancellation emails).

---

## Fan-out: friend group approval

The approve handler must fetch all `friendGroupSignups` rows for the request (not just the requester) and send one email per signup using `Promise.allSettled`. This means every parent who signed up — not just the initiator — is notified.

---

## Files touched

| File | Change |
|---|---|
| `api/src/services/email.ts` | Add `layout()` + `btn()` helpers; rewrite all templates; add `sendFriendGroupApproved` and `sendAdminOrderNotification` |
| `api/src/routes/webhooks.ts` | Switch to `Promise.allSettled`; add `sendAdminOrderNotification` |
| `api/src/routes/coach.ts` | Fetch signups after approve; fan-out `sendFriendGroupApproved` with `Promise.allSettled` |
| `api/src/index.ts` | Add `ADMIN_EMAIL` to `alwaysRequired` |
| `api/.env.example` | Add `ADMIN_EMAIL` example value |

No new files. No new dependencies.
