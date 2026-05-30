# Skatepark System Design

## Goal

Coaches declare which skateparks they operate at. Customers see which park their session will be held at during booking. Coaches can exclude specific parks on specific days of the week. Coaches set how far in advance they can be booked.

## Architecture

Three new DB tables (`skateparks`, `coachSkateparks`, `coachSkateparkExclusions`), two new columns on `coaches` (booking window), one new nullable column on `bookings` (selected park). Admin manages the parks master list; coaches associate themselves with parks and set day-level exclusions.

## Tech Stack

Hono API, Drizzle ORM + PostgreSQL (drizzle-kit push), SvelteKit 5 + Svelte 5 runes.

---

## Data Model

### New table: `skateparks`
- `id` uuid PK
- `name` varchar(255) not null
- `city` varchar(100) not null
- `createdAt` timestamp

### New table: `coachSkateparks`
- `id` uuid PK
- `coachId` uuid FK→coaches (cascade delete)
- `skateparkId` uuid FK→skateparks (cascade delete)
- Unique constraint on (coachId, skateparkId)

### New table: `coachSkateparkExclusions`
- `id` uuid PK
- `coachId` uuid FK→coaches (cascade delete)
- `dayOfWeek` smallint (0=Sun…6=Sat)
- `skateparkId` uuid FK→skateparks (cascade delete)
- Unique constraint on (coachId, dayOfWeek, skateparkId)
- Meaning: "on this day of the week, this coach is NOT at this park"

### `coaches` table additions
- `bookingWindowMinDays` smallint not null default(1)
- `bookingWindowMaxDays` smallint not null default(30)

### `bookings` table addition
- `skateparkId` uuid nullable FK→skateparks

---

## API

### Admin
- `GET /api/admin/skateparks` — list all parks ordered by city, name
- `POST /api/admin/skateparks` — `{ name, city }` → creates park
- `DELETE /api/admin/skateparks/:id` — deletes park (cascades to coach links and exclusions)

### Coach
- `GET /api/coach/skateparks` — returns `{ allParks, coachParkIds, exclusions }` where exclusions are `{ dayOfWeek, skateparkId }[]`
- `PUT /api/coach/skateparks` — `{ parkIds: string[] }` — replaces all coachSkateparks rows for this coach
- `PUT /api/coach/skatepark-exclusions` — `{ exclusions: { dayOfWeek: number, skateparkId: string }[] }` — replaces all exclusions for this coach
- `PUT /api/coach/me` already exists — extend to accept `bookingWindowMinDays` and `bookingWindowMaxDays`

### Public
- `GET /api/coaches/:id` — extend response to include:
  - `skateparks: Skatepark[]` (the coach's linked parks)
  - `bookingWindowMinDays: number`
  - `bookingWindowMaxDays: number`
- `GET /api/coaches/:id/slots` — each SlotDay gains `availableParks: Skatepark[]` (coach's parks minus day exclusions for that day of week)
- `POST /api/bookings` — accept optional `skateparkId: string`; store on booking; include park name in Shopify order location field

---

## Coach UI

### `/coach/parks` (new page)
- Section 1: "My parks" — checklist of all admin-created parks; coach ticks which they operate at
- Section 2: "Day exceptions" — matrix of coach's selected parks × days of week; check a cell to exclude that park on that day
- Save button for each section separately
- Add "Parks" link to coach sidebar nav

### `/coach/profile` (existing)
- Add two number inputs: "Min days booking advance" (1–365) and "Max days booking advance" (1–365)
- Validated: min < max

---

## Admin UI

### `/admin/skateparks` (new page)
- Table of parks with name, city, and delete button
- "Add Park" form at bottom: name + city fields
- Add "Skateparks" link to admin sidebar nav

---

## Customer Booking Flow

Coach page (`/coaches/[id]`) currently fetches slots for the next 14 days hardcoded. Changes:

1. Use `coach.bookingWindowMinDays` and `coach.bookingWindowMaxDays` for the slot fetch date range (from = today + minDays, to = today + maxDays)
2. SlotDays now include `availableParks[]` per day
3. When a user selects a time slot:
   - If 0 parks: proceed straight to BookingForm (no park shown)
   - If 1 park: auto-select it, show it in BookingForm summary
   - If 2+ parks: show a park picker UI step between slot selection and BookingForm
4. BookingForm gains an optional `skateparkName` prop for the summary display and passes `skateparkId` to `api.createBooking`

---

## Admin Bookings View

Add "Park" column to the bookings table. Show park name if set, "—" otherwise.

---

## Security

- Admin skatepark endpoints: guarded by requireRole('admin')
- Coach skatepark endpoints: guarded by requireRole('coach'); coachId taken from session, never from request body
- Public endpoints: no auth required; address field already excluded from coach public responses

---

## Constraints & Edge Cases

- If a coach has no parks linked: booking proceeds with no park selection (park is null)
- If all parks excluded on a given day: booking proceeds with no park selection
- Deleting a skatepark cascades to all coachSkateparks and coachSkateparkExclusions rows
- Booking window validation: minDays ≥ 1, maxDays ≤ 365, min < max (enforced server-side)
- Group lessons are unaffected — they already store `locationName` separately
