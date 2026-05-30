# Sleeper Scooters Coaching Hub — Product Roadmap

This file tracks the five planned improvement sub-projects. Each gets its own spec + implementation plan. Work through them in order.

---

## Sub-projects

- [x] **1. Customer UI + Map** ✅ DONE
  - Landing page redesign (more premium, less generic)
  - NZ map rebuild: accurate shape, coach pins with lat/lng, click-anywhere-to-find-nearest, zoom/pan, beautiful minimal single-colour aesthetic
  - Coach list moved below the map (not side by side)
  - Spec: `docs/superpowers/specs/2026-05-30-customer-ui-map-design.md`
  - Plan: `docs/superpowers/plans/2026-05-30-customer-ui-map.md`

- [x] **2. Admin pricing + group capacity** ✅ DONE
  - Remove `hourlyRate` from coach profile editing (coaches cannot set their own rate)
  - Admin sets `privateRateNzd` and `groupRateNzd` per coach
  - Coach sets their group lesson max participants (capped at 8)
  - Spec: `docs/superpowers/specs/2026-05-30-admin-pricing-group-capacity.md`
  - Plan: `docs/superpowers/plans/2026-05-30-admin-pricing-group-capacity.md`

- [x] **3. Skatepark system** ✅ DONE
  - Coaches list the skateparks they operate at
  - Per-day skatepark availability (e.g., "Mon: all parks except Riverside")
  - Default: available at all listed parks
  - Skatepark shown to customers during booking flow
  - Booking availability window: coaches set how far in advance they can be booked (e.g., 1 week to 1 month)
  - Spec: `docs/superpowers/specs/2026-05-30-skatepark-system-design.md`
  - Plan: `docs/superpowers/plans/2026-05-30-skatepark-system.md`

- [x] **4. Friend group lesson request** ✅ DONE
  - Customer can request a "friend group" lesson when no group lesson exists but coach is available
  - Minimum number of signups required before it goes live (coach configures this)
  - Coach receives request, can approve → auto-creates group lesson marked as `friend_group` type
  - All participants notified on approval
  - Spec: `docs/superpowers/specs/2026-05-30-friend-group-lesson-design.md`
  - Plan: `docs/superpowers/plans/2026-05-30-friend-group-lesson.md`

- [x] **5. Email notifications** ✅ DONE
  - Coach: booking confirmation email with a "manage bookings" link button
  - Customer: friend group lesson accepted notification
  - Admin: order notification for every confirmed booking (like a Shopify order alert)
  - Improve all email templates (better HTML, on-brand)
  - Spec: `docs/superpowers/specs/2026-05-30-email-notifications-design.md`
  - Plan: `docs/superpowers/plans/2026-05-30-email-notifications.md`

---

## Notes

- Each sub-project must be fully built and reviewed before moving to the next.
- Tick the checkbox and fill in Spec/Plan paths when each is completed.
- Sub-projects 3 and 4 are dependent on sub-project 2 (pricing must be admin-controlled before friend groups create lessons).
- Sub-project 5 (email) can be partially done alongside 3 and 4 but gets a dedicated pass at the end.
