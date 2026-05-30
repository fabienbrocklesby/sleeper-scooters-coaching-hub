# Admin Pricing + Group Capacity — Design Spec

**Date:** 2026-05-30

## Goal

Remove coach self-pricing; move rate control to admin. Add per-coach group lesson capacity cap managed by the coach themselves.

---

## Requirements

### 1. Remove `hourlyRate` from coach self-edit

Coaches should not be able to set their own rate. The `hourlyRate` field must be removed from the coach profile edit page entirely. The backend `PUT /coach/me` already ignores `hourlyRate` in the destructured body, but the field still appears in the form — it must be removed from the form and the server action.

### 2. Admin sets `privateRateNzd` and `groupRateNzd`

Replace the single `hourlyRate` field with two distinct rates, admin-only:

- **`privateRateNzd`** — per-session rate for private lessons (integer, NZD cents)
- **`groupRateNzd`** — per-session rate for group lessons (integer, NZD cents)

Both fields appear on the admin coach create and edit forms. The public coach card and coach detail page display `privateRateNzd` as the private lesson rate.

The bookings route uses `privateRateNzd` (not `hourlyRate`) when creating a Shopify draft order for private bookings.

### 3. Coach sets `groupMaxParticipants` (capped at 8)

Coaches can set how many participants they accept per group lesson via their profile edit page. Field: `groupMaxParticipants` (smallint, 1–8). The API enforces the cap at 8 server-side. The field is visible to coaches on their profile page with a clear label and a note that the max is 8.

**Note:** `groupMaxParticipants` on the coach is a *default/preference*, separate from `maxParticipants` on each individual `groupLessons` record. The per-lesson `maxParticipants` is still set when a coach creates a lesson — but the coach profile field serves as their preferred cap and could pre-fill lesson creation (not required in this sub-project).

---

## Schema Changes

**`coaches` table:**
- Remove: `hourlyRate integer not null`
- Add: `privateRateNzd integer not null default 0`
- Add: `groupRateNzd integer not null default 0`
- Add: `groupMaxParticipants smallint not null default 8`

Migration: `drizzle-kit push` (direct push, no migration files).

---

## API Changes

### `POST /api/admin/coaches`
- Remove `hourlyRate` from accepted body
- Accept `privateRateNzd: number` and `groupRateNzd: number`

### `PUT /api/admin/coaches/:id`
- Remove `hourlyRate` from accepted partial
- Accept `privateRateNzd?: number` and `groupRateNzd?: number`

### `PUT /api/coach/me`
- Add `groupMaxParticipants?: number` to accepted body
- Clamp server-side: `Math.min(Math.max(1, body.groupMaxParticipants), 8)`
- Do NOT accept `privateRateNzd` or `groupRateNzd` from coach self-edit

### `POST /api/bookings`
- Private bookings: use `coach.privateRateNzd` instead of `coach.hourlyRate`

---

## UI Changes

### Admin — Coach List (`/admin/coaches`)
- Table: replace "Rate (NZD/hr)" column with "Private" and "Group" columns showing formatted rates
- Create form: replace single `hourlyRate` field with `privateRateNzd` and `groupRateNzd` fields

### Admin — Coach Edit (`/admin/coaches/[id]`)
- Replace `hourlyRate` field with `privateRateNzd` and `groupRateNzd` fields

### Coach — Profile Edit (`/coach/profile`)
- Remove `hourlyRate` field and all related form parsing
- Add `groupMaxParticipants` number field (min=1, max=8)

### Customer — Coach Card (`CoachCard.svelte`)
- Display `privateRateNzd` as the rate

### Customer — Coach Detail (`/coaches/[id]`)
- `rateDisplay` uses `privateRateNzd`
- `BookingForm` `priceNzd` prop for private bookings uses `coach.privateRateNzd`

---

## TypeScript — `Coach` Interface

```ts
export interface Coach {
  id: string; userId: string; name: string; bio: string | null
  photoUrl: string | null; city: string; instagram: string | null
  specialties: string[]; isActive: boolean; createdAt: string
  latitude: number | null; longitude: number | null
  privateRateNzd: number; groupRateNzd: number; groupMaxParticipants: number
}
```

---

## What This Does NOT Change

- `groupLessons.maxParticipants` — per-lesson cap remains (coach sets it when creating a lesson)
- `groupLessons.priceNzd` — per-lesson price remains (coach sets it when creating a lesson)
- All booking flow logic except the private rate lookup
- Coach availability, bookings, lessons management
