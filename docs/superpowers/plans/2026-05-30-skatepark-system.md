# Skatepark System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add skatepark management — admin creates parks, coaches link to parks + set day exclusions, customers see/pick their park during booking. Coaches also set their booking window.

**Architecture:** Three new DB tables (skateparks, coachSkateparks, coachSkateparkExclusions), two new coaches columns (bookingWindowMinDays/Max), one new bookings column (skateparkId). New admin and coach UI pages, extended public API, updated customer booking flow.

**Tech Stack:** Hono, Drizzle ORM + PostgreSQL (drizzle-kit push --force), SvelteKit 5 + Svelte 5 runes ($state, $derived, $props), TypeScript.

---

### Task 1: DB schema + push

**Files:**
- Modify: `api/src/db/schema.ts`

- [ ] **Step 1: Add new tables and columns to schema.ts**

Add after the coaches table:

```ts
export const skateparks = pgTable('skateparks', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const coachSkateparks = pgTable('coach_skateparks', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  skateparkId: uuid('skatepark_id').references(() => skateparks.id, { onDelete: 'cascade' }).notNull(),
}, (t) => [unique().on(t.coachId, t.skateparkId)])

export const coachSkateparkExclusions = pgTable('coach_skatepark_exclusions', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  dayOfWeek: smallint('day_of_week').notNull(),
  skateparkId: uuid('skatepark_id').references(() => skateparks.id, { onDelete: 'cascade' }).notNull(),
}, (t) => [unique().on(t.coachId, t.dayOfWeek, t.skateparkId)])
```

Add to `coaches` table (after groupMaxParticipants):
```ts
bookingWindowMinDays: smallint('booking_window_min_days').notNull().default(1),
bookingWindowMaxDays: smallint('booking_window_max_days').notNull().default(30),
```

Add to `bookings` table (after notes):
```ts
skateparkId: uuid('skatepark_id').references(() => skateparks.id),
```

Also add `unique` to imports from `drizzle-orm/pg-core`.

- [ ] **Step 2: Push schema to DB**

```bash
cd api && npx drizzle-kit push --force
```

Expected: `[✓] Changes applied`

- [ ] **Step 3: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/db/schema.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: add skateparks schema tables and booking window columns"
```

---

### Task 2: Admin skatepark API

**Files:**
- Modify: `api/src/routes/admin.ts`

- [ ] **Step 1: Import new tables**

At the top of admin.ts, add `skateparks` to imports:
```ts
import { coaches, users, bookings, groupLessons, skateparks } from '../db/schema.js'
```

- [ ] **Step 2: Add GET /skateparks**

```ts
router.get('/skateparks', async (c) => {
  const rows = await db.select().from(skateparks).orderBy(skateparks.city, skateparks.name)
  return c.json(rows)
})
```

- [ ] **Step 3: Add POST /skateparks**

```ts
router.post('/skateparks', async (c) => {
  const body = await c.req.json<{ name: string; city: string }>()
  if (!body.name?.trim() || !body.city?.trim()) {
    return c.json({ error: 'name and city are required' }, 400)
  }
  const [park] = await db.insert(skateparks).values({
    name: body.name.trim(), city: body.city.trim()
  }).returning()
  return c.json(park, 201)
})
```

- [ ] **Step 4: Add DELETE /skateparks/:id**

```ts
router.delete('/skateparks/:id', async (c) => {
  const id = c.req.param('id')
  await db.delete(skateparks).where(eq(skateparks.id, id))
  return c.json({ ok: true })
})
```

- [ ] **Step 5: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/routes/admin.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: admin CRUD endpoints for skateparks"
```

---

### Task 3: Coach skatepark API

**Files:**
- Modify: `api/src/routes/coach.ts`

- [ ] **Step 1: Import new tables**

Add to imports in coach.ts:
```ts
import { coaches, availabilitySlots, groupLessons, skateparks, coachSkateparks, coachSkateparkExclusions } from '../db/schema.js'
```

Also add `inArray` to drizzle-orm imports if not present.

- [ ] **Step 2: GET /skateparks**

Returns all parks, which ones the coach is at, and their exclusions. Coach gets this info to render their parks management UI.

```ts
router.get('/skateparks', async (c) => {
  const coachId = c.get('user').coachId
  const [allParks, myLinks, myExclusions] = await Promise.all([
    db.select().from(skateparks).orderBy(skateparks.city, skateparks.name),
    db.select().from(coachSkateparks).where(eq(coachSkateparks.coachId, coachId)),
    db.select().from(coachSkateparkExclusions).where(eq(coachSkateparkExclusions.coachId, coachId))
  ])
  return c.json({
    allParks,
    coachParkIds: myLinks.map(l => l.skateparkId),
    exclusions: myExclusions.map(e => ({ dayOfWeek: e.dayOfWeek, skateparkId: e.skateparkId }))
  })
})
```

- [ ] **Step 3: PUT /skateparks (replace coach's park list)**

```ts
router.put('/skateparks', async (c) => {
  const coachId = c.get('user').coachId
  const body = await c.req.json<{ parkIds: string[] }>()
  await db.delete(coachSkateparks).where(eq(coachSkateparks.coachId, coachId))
  if (body.parkIds.length > 0) {
    await db.insert(coachSkateparks).values(
      body.parkIds.map(skateparkId => ({ coachId, skateparkId }))
    )
  }
  return c.json({ ok: true })
})
```

- [ ] **Step 4: PUT /skatepark-exclusions (replace coach's day exclusions)**

```ts
router.put('/skatepark-exclusions', async (c) => {
  const coachId = c.get('user').coachId
  const body = await c.req.json<{ exclusions: { dayOfWeek: number; skateparkId: string }[] }>()
  await db.delete(coachSkateparkExclusions).where(eq(coachSkateparkExclusions.coachId, coachId))
  if (body.exclusions.length > 0) {
    await db.insert(coachSkateparkExclusions).values(
      body.exclusions.map(e => ({ coachId, dayOfWeek: e.dayOfWeek, skateparkId: e.skateparkId }))
    )
  }
  return c.json({ ok: true })
})
```

- [ ] **Step 5: Extend PUT /me to accept bookingWindowMinDays/Max**

In the existing `PUT /me` handler, add to the accepted body type:
```ts
bookingWindowMinDays?: number
bookingWindowMaxDays?: number
```

And add to the update object:
```ts
if (body.bookingWindowMinDays !== undefined)
  update.bookingWindowMinDays = Math.min(Math.max(1, Math.round(body.bookingWindowMinDays)), 365)
if (body.bookingWindowMaxDays !== undefined)
  update.bookingWindowMaxDays = Math.min(Math.max(1, Math.round(body.bookingWindowMaxDays)), 365)
```

- [ ] **Step 6: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/routes/coach.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: coach skatepark and booking-window API endpoints"
```

---

### Task 4: Update public coaches API + slots

**Files:**
- Modify: `api/src/routes/coaches.ts`
- Modify: `api/src/routes/availability.ts`

- [ ] **Step 1: Extend GET /api/coaches/:id to include parks and booking window**

In `coaches.ts`, import new tables:
```ts
import { coaches, groupLessons, coachSkateparks, skateparks } from '../db/schema.js'
```

In the `/:id` handler, after fetching the coach row, fetch their parks:
```ts
const coachParks = await db
  .select({ id: skateparks.id, name: skateparks.name, city: skateparks.city })
  .from(coachSkateparks)
  .innerJoin(skateparks, eq(coachSkateparks.skateparkId, skateparks.id))
  .where(eq(coachSkateparks.coachId, id))

return c.json({ ...coachRows[0], groupLessons: upcomingLessons, skateparks: coachParks })
```

The public response already excludes `address` via `publicCoachColumns` so `bookingWindowMinDays` and `bookingWindowMaxDays` will be included automatically (they were added to the coaches table).

- [ ] **Step 2: Extend slots endpoint to include availableParks per day**

In `availability.ts`, import coachSkateparkExclusions and skateparks:
```ts
import { availabilitySlots, bookings, coachSkateparks, coachSkateparkExclusions, skateparks } from '../db/schema.js'
import { eq, and } from 'drizzle-orm'
```

Before computing slots, fetch coach's parks and exclusions:
```ts
const [coachParkLinks, exclusions] = await Promise.all([
  db.select({ id: skateparks.id, name: skateparks.name, city: skateparks.city })
    .from(coachSkateparks)
    .innerJoin(skateparks, eq(coachSkateparks.skateparkId, skateparks.id))
    .where(eq(coachSkateparks.coachId, coachId)),
  db.select({ dayOfWeek: coachSkateparkExclusions.dayOfWeek, skateparkId: coachSkateparkExclusions.skateparkId })
    .from(coachSkateparkExclusions)
    .where(eq(coachSkateparkExclusions.coachId, coachId))
])
```

After computing slots, map each SlotDay to add `availableParks`:
```ts
const slotsWithParks = slots.map(day => {
  const d = new Date(day.date + 'T12:00:00')
  const dow = d.getDay()
  const excludedIds = new Set(
    exclusions.filter(e => e.dayOfWeek === dow).map(e => e.skateparkId)
  )
  const availableParks = coachParkLinks.filter(p => !excludedIds.has(p.id))
  return { ...day, availableParks }
})
return c.json(slotsWithParks)
```

- [ ] **Step 3: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/routes/coaches.ts api/src/routes/availability.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: include skateparks and booking window in public coach/slots API"
```

---

### Task 5: Update bookings API to accept skateparkId

**Files:**
- Modify: `api/src/routes/bookings.ts`

- [ ] **Step 1: Accept skateparkId in request body**

Add to the request body type:
```ts
skateparkId?: string
```

- [ ] **Step 2: Fetch park name if provided**

After fetching the coach, if `body.skateparkId` is provided:
```ts
import { skateparks } from '../db/schema.js'

let parkName: string | null = null
if (body.skateparkId) {
  const parkRows = await db.select().from(skateparks).where(eq(skateparks.id, body.skateparkId)).limit(1)
  if (parkRows[0]) parkName = parkRows[0].name
}
```

- [ ] **Step 3: Use park name in Shopify location field**

Update the `locationName` variable for private bookings:
```ts
if (body.bookingType === 'private') {
  // existing date/time logic...
  locationName = parkName ?? coach.city
}
```

- [ ] **Step 4: Store skateparkId on booking**

In the `db.insert(bookings).values({...})` call, add:
```ts
skateparkId: body.skateparkId ?? null,
```

- [ ] **Step 5: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/routes/bookings.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: store skateparkId on bookings, use park name in Shopify location"
```

---

### Task 6: Update web API types

**Files:**
- Modify: `web/src/lib/api.ts`

- [ ] **Step 1: Add Skatepark interface**

```ts
export interface Skatepark {
  id: string; name: string; city: string; createdAt?: string
}
```

- [ ] **Step 2: Update Coach interface**

Add fields:
```ts
bookingWindowMinDays: number; bookingWindowMaxDays: number
skateparks?: Skatepark[]
```

- [ ] **Step 3: Update SlotDay interface**

```ts
export interface SlotDay {
  date: string
  slots: { start: string; end: string }[]
  availableParks: Skatepark[]
}
```

- [ ] **Step 4: Update Booking interface**

Add:
```ts
skateparkId: string | null
```

- [ ] **Step 5: Update createBooking to accept skateparkId**

```ts
createBooking: (data: {
  coachId: string; bookingType: 'private' | 'group'; parentName: string
  parentEmail: string; childName: string; childAge?: number
  lessonDate?: string; startTime?: string; groupLessonId?: string
  notes?: string; skateparkId?: string
}) => apiFetch<{ booking_id: string; checkout_url: string }>('/api/bookings', {
  method: 'POST', body: JSON.stringify(data)
}),
```

- [ ] **Step 6: Add admin skatepark API methods**

```ts
adminGetSkateparks: (cookie: string) =>
  apiFetch<Skatepark[]>('/api/admin/skateparks', {}, cookie),
adminCreateSkatepark: (data: { name: string; city: string }, cookie: string) =>
  apiFetch<Skatepark>('/api/admin/skateparks', {
    method: 'POST', body: JSON.stringify(data)
  }, cookie),
adminDeleteSkatepark: (id: string, cookie: string) =>
  apiFetch<void>(`/api/admin/skateparks/${id}`, { method: 'DELETE' }, cookie),
```

- [ ] **Step 7: Add coach skatepark API methods**

```ts
getCoachSkateparks: (cookie: string) =>
  apiFetch<{ allParks: Skatepark[]; coachParkIds: string[]; exclusions: { dayOfWeek: number; skateparkId: string }[] }>('/api/coach/skateparks', {}, cookie),
setCoachSkateparks: (parkIds: string[], cookie: string) =>
  apiFetch<void>('/api/coach/skateparks', {
    method: 'PUT', body: JSON.stringify({ parkIds })
  }, cookie),
setCoachSkateparkExclusions: (exclusions: { dayOfWeek: number; skateparkId: string }[], cookie: string) =>
  apiFetch<void>('/api/coach/skatepark-exclusions', {
    method: 'PUT', body: JSON.stringify({ exclusions })
  }, cookie),
```

- [ ] **Step 8: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add web/src/lib/api.ts
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: add Skatepark types and API methods to web api client"
```

---

### Task 7: Admin skateparks UI

**Files:**
- Create: `web/src/routes/admin/skateparks/+page.server.ts`
- Create: `web/src/routes/admin/skateparks/+page.svelte`
- Modify: `web/src/routes/admin/+layout.svelte`

- [ ] **Step 1: Create +page.server.ts**

```ts
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
  const cookie = cookies.get('session') ?? ''
  const skateparks = await api.adminGetSkateparks(cookie)
  return { skateparks }
}

export const actions: Actions = {
  create: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const name = (data.get('name') as string)?.trim()
    const city = (data.get('city') as string)?.trim()
    if (!name || !city) return fail(400, { error: 'Name and city are required.' })
    try {
      await api.adminCreateSkatepark({ name, city }, cookie)
      return { success: 'Skatepark created.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  },
  delete: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'admin') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const id = data.get('id') as string
    if (!id) return fail(400, { error: 'ID required.' })
    try {
      await api.adminDeleteSkatepark(id, cookie)
      return { success: 'Skatepark deleted.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
```

- [ ] **Step 2: Create +page.svelte**

```svelte
<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()
  let showAddForm = $state(false)

  $effect(() => { if (form?.success) showAddForm = false })
</script>

<div class="page-header">
  <h1>Skateparks</h1>
  <p>Manage the list of parks coaches can operate at.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="table-wrap" style="margin-bottom: 32px;">
  <table>
    <thead>
      <tr><th>Name</th><th>City</th><th>Actions</th></tr>
    </thead>
    <tbody>
      {#each data.skateparks as park (park.id)}
        <tr>
          <td>{park.name}</td>
          <td>{park.city}</td>
          <td>
            <form method="POST" action="?/delete" use:enhance style="display:inline;">
              <input type="hidden" name="id" value={park.id} />
              <button class="btn btn-ghost" style="padding: 6px 14px; font-size: var(--text-xs); color: var(--color-danger);" type="submit">Delete</button>
            </form>
          </td>
        </tr>
      {:else}
        <tr><td colspan="3" style="text-align:center; color: var(--color-text-muted);">No skateparks yet.</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<div style="margin-bottom: 24px;">
  <button class="btn btn-ghost" onclick={() => (showAddForm = !showAddForm)}>
    {showAddForm ? 'Cancel' : '+ Add Skatepark'}
  </button>
</div>

{#if showAddForm}
  <div class="form-panel">
    <h2 style="font-size: var(--text-lg); font-weight: 700; margin-bottom: 24px;">New Skatepark</h2>
    <form method="POST" action="?/create" use:enhance>
      <div class="field">
        <label class="label" for="name">Name *</label>
        <input id="name" name="name" type="text" required placeholder="e.g. Riverside Skatepark" />
      </div>
      <div class="field">
        <label class="label" for="city">City *</label>
        <input id="city" name="city" type="text" required placeholder="e.g. Nelson" />
      </div>
      <button class="btn btn-primary" type="submit">Create Skatepark</button>
    </form>
  </div>
{/if}
```

- [ ] **Step 3: Add Skateparks nav link to admin sidebar**

In `web/src/routes/admin/+layout.svelte`, add after the Group Lessons link:
```svelte
<a href="/admin/skateparks" class:active={$page.url.pathname.startsWith('/admin/skateparks')}>Skateparks</a>
```

- [ ] **Step 4: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add web/src/routes/admin/skateparks/ web/src/routes/admin/+layout.svelte
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: admin skateparks management UI"
```

---

### Task 8: Coach parks management UI

**Files:**
- Create: `web/src/routes/coach/parks/+page.server.ts`
- Create: `web/src/routes/coach/parks/+page.svelte`
- Modify: `web/src/routes/coach/+layout.svelte`

- [ ] **Step 1: Create +page.server.ts**

```ts
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies }) => {
  if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
  const cookie = cookies.get('session') ?? ''
  const skateparkData = await api.getCoachSkateparks(cookie)
  return skateparkData
}

export const actions: Actions = {
  setParks: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const parkIds = data.getAll('parkIds') as string[]
    try {
      await api.setCoachSkateparks(parkIds, cookie)
      return { success: 'Parks saved.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  },
  setExclusions: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') redirect(302, '/login')
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()
    const rawExclusions = data.getAll('exclusion') as string[]
    const exclusions = rawExclusions.map(e => {
      const [dayOfWeek, skateparkId] = e.split(':')
      return { dayOfWeek: parseInt(dayOfWeek, 10), skateparkId }
    }).filter(e => !isNaN(e.dayOfWeek) && e.skateparkId)
    try {
      await api.setCoachSkateparkExclusions(exclusions, cookie)
      return { success: 'Schedule saved.' }
    } catch (e) {
      return fail(500, { error: String(e) })
    }
  }
}
```

- [ ] **Step 2: Create +page.svelte**

```svelte
<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  let selectedParkIds = $state(new Set(data.coachParkIds))

  let exclusionSet = $state(
    new Set(data.exclusions.map((e: { dayOfWeek: number; skateparkId: string }) => `${e.dayOfWeek}:${e.skateparkId}`))
  )

  let myParks = $derived(data.allParks.filter((p: { id: string }) => selectedParkIds.has(p.id)))

  function togglePark(id: string) {
    const next = new Set(selectedParkIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    selectedParkIds = next
  }

  function toggleExclusion(dow: number, parkId: string) {
    const key = `${dow}:${parkId}`
    const next = new Set(exclusionSet)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    exclusionSet = next
  }
</script>

<div class="page-header">
  <h1>My Parks</h1>
  <p>Select which skateparks you operate at and set your weekly schedule.</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel" style="margin-bottom: 24px;">
  <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 16px;">Parks I operate at</h2>
  <form method="POST" action="?/setParks" use:enhance>
    {#each data.allParks as park (park.id)}
      <label class="check-row">
        <input
          type="checkbox"
          name="parkIds"
          value={park.id}
          checked={selectedParkIds.has(park.id)}
          onchange={() => togglePark(park.id)}
          style="width: auto;"
        />
        <span>{park.name} <span style="color: var(--color-text-muted); font-size: var(--text-sm);">— {park.city}</span></span>
      </label>
    {:else}
      <p style="color: var(--color-text-muted); font-size: var(--text-sm);">No skateparks set up yet. Ask an admin to add parks.</p>
    {/each}
    {#if data.allParks.length > 0}
      <button class="btn btn-primary" type="submit" style="margin-top: 16px;">Save parks</button>
    {/if}
  </form>
</div>

{#if myParks.length > 1}
  <div class="form-panel">
    <h2 style="font-size: var(--text-base); font-weight: 700; margin-bottom: 4px;">Day exceptions</h2>
    <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 16px;">
      Check a cell to mark that you are NOT at that park on that day.
    </p>
    <form method="POST" action="?/setExclusions" use:enhance>
      <div class="exclusion-grid" style="overflow-x: auto;">
        <table class="exc-table">
          <thead>
            <tr>
              <th></th>
              {#each DAY_NAMES as day}
                <th>{day}</th>
              {/each}
            </tr>
          </thead>
          <tbody>
            {#each myParks as park (park.id)}
              <tr>
                <td class="park-name">{park.name}</td>
                {#each [0,1,2,3,4,5,6] as dow}
                  <td class="exc-cell">
                    <input
                      type="checkbox"
                      name="exclusion"
                      value="{dow}:{park.id}"
                      checked={exclusionSet.has(`${dow}:${park.id}`)}
                      onchange={() => toggleExclusion(dow, park.id)}
                      style="width: auto;"
                    />
                  </td>
                {/each}
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      <button class="btn btn-primary" type="submit" style="margin-top: 16px;">Save schedule</button>
    </form>
  </div>
{/if}

<style>
  .check-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    cursor: pointer;
    font-size: var(--text-sm);
    border-bottom: 1px solid var(--color-border);
  }
  .check-row:last-of-type { border-bottom: none; }

  .exc-table { border-collapse: collapse; min-width: 480px; }
  .exc-table th, .exc-table td { padding: 8px 12px; text-align: center; font-size: var(--text-sm); }
  .exc-table th { color: var(--color-text-muted); font-weight: 600; border-bottom: 1px solid var(--color-border); }
  .park-name { text-align: left; color: var(--color-text); white-space: nowrap; border-right: 1px solid var(--color-border); }
  .exc-cell { border-bottom: 1px solid var(--color-border); }
</style>
```

- [ ] **Step 3: Add Parks nav link to coach sidebar**

Read `web/src/routes/coach/+layout.svelte` and add after the existing nav links:
```svelte
<a href="/coach/parks" class:active={$page.url.pathname.startsWith('/coach/parks')}>My Parks</a>
```

- [ ] **Step 4: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add web/src/routes/coach/parks/ web/src/routes/coach/+layout.svelte
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: coach parks management UI"
```

---

### Task 9: Coach booking window UI (profile page)

**Files:**
- Modify: `web/src/routes/coach/profile/+page.svelte`
- Modify: `web/src/routes/coach/profile/+page.server.ts`

- [ ] **Step 1: Add booking window fields to profile form**

In `+page.svelte`, add before the save button:

```svelte
<div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
  <div class="field">
    <label class="label" for="bookingWindowMinDays">Min days advance booking</label>
    <input
      id="bookingWindowMinDays"
      name="bookingWindowMinDays"
      type="number"
      min="1"
      max="365"
      value={profile.bookingWindowMinDays}
    />
  </div>
  <div class="field">
    <label class="label" for="bookingWindowMaxDays">Max days advance booking</label>
    <input
      id="bookingWindowMaxDays"
      name="bookingWindowMaxDays"
      type="number"
      min="1"
      max="365"
      value={profile.bookingWindowMaxDays}
    />
  </div>
</div>
<p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: -8px;">
  e.g. min 1, max 30 means customers can book from tomorrow up to 30 days ahead.
</p>
```

- [ ] **Step 2: Read and send booking window in server action**

In `+page.server.ts`, in the default action, add:
```ts
const bookingWindowMinDaysRaw = parseInt(formData.get('bookingWindowMinDays') as string, 10)
const bookingWindowMaxDaysRaw = parseInt(formData.get('bookingWindowMaxDays') as string, 10)
const bookingWindowMinDays = isNaN(bookingWindowMinDaysRaw) ? undefined : Math.min(Math.max(1, bookingWindowMinDaysRaw), 365)
const bookingWindowMaxDays = isNaN(bookingWindowMaxDaysRaw) ? undefined : Math.min(Math.max(1, bookingWindowMaxDaysRaw), 365)
```

And include in the `updateMyProfile` call:
```ts
await api.updateMyProfile(
  { bio, photoUrl, instagram, specialties, groupMaxParticipants, bookingWindowMinDays, bookingWindowMaxDays },
  cookie
)
```

- [ ] **Step 3: Extend updateMyProfile type in api.ts to accept booking window**

In `web/src/lib/api.ts`, `updateMyProfile` takes `Partial<Coach>` which now includes `bookingWindowMinDays/Max` — no change needed.

- [ ] **Step 4: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add web/src/routes/coach/profile/
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: booking window min/max fields on coach profile"
```

---

### Task 10: Customer booking flow with park selection

**Files:**
- Modify: `web/src/routes/coaches/[id]/+page.server.ts`
- Modify: `web/src/routes/coaches/[id]/+page.svelte`
- Modify: `web/src/lib/components/BookingForm.svelte`

- [ ] **Step 1: Use booking window in slot fetch (+page.server.ts)**

Replace the hardcoded 14-day window:
```ts
const today = new Date()
const fromDate = new Date(today)
fromDate.setDate(today.getDate() + (coach.bookingWindowMinDays ?? 1))
const toDate = new Date(today)
toDate.setDate(today.getDate() + (coach.bookingWindowMaxDays ?? 30))

const [coachWithLessons, slotDays] = await Promise.all([
  api.getCoach(params.id, session),
  api.getSlots(
    params.id,
    fromDate.toISOString().split('T')[0],
    toDate.toISOString().split('T')[0],
    session
  )
])
return { coach: coachWithLessons, slotDays }
```

Note: we need the coach data to get bookingWindowMinDays before fetching slots. Fetch coach first, then use its values for the slot range. Structure as two sequential awaits:

```ts
export const load: PageServerLoad = async ({ params, cookies }) => {
  const session = cookies.get('session')
  try {
    const coach = await api.getCoach(params.id, session)
    const today = new Date()
    const minDays = coach.bookingWindowMinDays ?? 1
    const maxDays = coach.bookingWindowMaxDays ?? 30
    const fromDate = new Date(today.getTime() + minDays * 86400000)
    const toDate = new Date(today.getTime() + maxDays * 86400000)
    const slotDays = await api.getSlots(
      params.id,
      fromDate.toISOString().split('T')[0],
      toDate.toISOString().split('T')[0],
      session
    )
    return { coach, slotDays }
  } catch {
    error(404, 'Coach not found')
  }
}
```

- [ ] **Step 2: Add park selection state to +page.svelte**

Add new state after the existing state variables:
```ts
let selectedPark = $state<import('$lib/api.js').Skatepark | null>(null)
let availableParksForSlot = $state<import('$lib/api.js').Skatepark[]>([])
let showParkPicker = $state(false)
```

Update `handleSlotSelect`:
```ts
function handleSlotSelect(date: string, slot: string) {
  selectedDate = date
  selectedSlot = slot || null
  selectedGroupLesson = null
  selectedPark = null
  showParkPicker = false

  if (!slot) { showBookingForm = false; return }

  const dayData = slotDays.find(d => d.date === date)
  const parks = dayData?.availableParks ?? []
  availableParksForSlot = parks

  if (parks.length === 0) {
    showBookingForm = true
    showParkPicker = false
  } else if (parks.length === 1) {
    selectedPark = parks[0]
    showBookingForm = true
    showParkPicker = false
  } else {
    showParkPicker = true
    showBookingForm = false
  }
}
```

Update `resetBooking`:
```ts
function resetBooking() {
  showBookingForm = false
  showParkPicker = false
  selectedDate = null
  selectedSlot = null
  selectedGroupLesson = null
  selectedPark = null
  availableParksForSlot = []
}
```

- [ ] **Step 3: Add park picker UI in +page.svelte**

In the private lesson section, between the slot picker and the booking form, add:

```svelte
{#if showParkPicker && selectedDate && selectedSlot}
  <div class="form-section">
    <button class="back-btn" onclick={() => { showParkPicker = false; selectedSlot = null; selectedDate = null }}>← Change time</button>
    <h3 style="font-size: var(--text-base); font-weight: 700; margin: 16px 0 12px;">Choose a skatepark</h3>
    <div class="park-list">
      {#each availableParksForSlot as park (park.id)}
        <button
          class="park-option"
          onclick={() => { selectedPark = park; showParkPicker = false; showBookingForm = true }}
        >
          <span class="park-option-name">{park.name}</span>
          <span class="park-option-city">{park.city}</span>
        </button>
      {/each}
    </div>
  </div>
{/if}
```

And update the BookingForm call to pass `skateparkId` and `skateparkName`:
```svelte
<BookingForm
  coachId={coach.id}
  bookingType="private"
  lessonDate={selectedDate}
  startTime={selectedSlot}
  priceNzd={coach.privateRateNzd}
  coachName={coach.name}
  whenDisplay={formatSlotDisplay(selectedDate, selectedSlot)}
  skateparkId={selectedPark?.id}
  skateparkName={selectedPark?.name}
/>
```

Add park styles:
```css
.park-list { display: flex; flex-direction: column; gap: 8px; }
.park-option {
  display: flex; flex-direction: column; align-items: flex-start;
  padding: 14px 16px; border: 1px solid var(--color-border);
  border-radius: var(--radius); background: var(--color-surface);
  cursor: pointer; transition: border-color 0.15s, background 0.15s;
  text-align: left; width: 100%;
}
.park-option:hover { border-color: var(--color-accent); background: var(--color-surface-2); }
.park-option-name { font-weight: 600; font-size: var(--text-sm); }
.park-option-city { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
```

- [ ] **Step 4: Update BookingForm.svelte to accept and display park**

Add to Props interface:
```ts
skateparkId?: string
skateparkName?: string
```

Add to let destructuring:
```ts
let { coachId, bookingType, lessonDate, startTime, groupLessonId, priceNzd, coachName, whenDisplay, skateparkId, skateparkName }: Props = $props()
```

Pass to `api.createBooking`:
```ts
skateparkId: skateparkId || undefined,
```

Add to booking summary display (after When row):
```svelte
{#if skateparkName}
  <div class="summary-row">
    <span class="label-text">Park</span>
    <span>{skateparkName}</span>
  </div>
{/if}
```

- [ ] **Step 5: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add web/src/routes/coaches/[id]/ web/src/lib/components/BookingForm.svelte
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: park selection step in customer booking flow"
```

---

### Task 11: Admin bookings — show park column

**Files:**
- Modify: `web/src/routes/admin/+page.svelte`
- Modify: `web/src/routes/admin/+page.server.ts`

- [ ] **Step 1: Check admin bookings page and extend the response if needed**

Read `web/src/routes/admin/+page.svelte` to find the bookings table. The `Booking` interface now includes `skateparkId`. The admin API returns `skateparkId` (it's on the booking row) but not the park name. To show the name, join to skateparks in the admin bookings query in `api/src/routes/admin.ts`.

In `admin.ts`, in the GET /bookings handler, extend the select to include park name:
```ts
import { coaches, users, bookings, groupLessons, skateparks } from '../db/schema.js'
// ...
const rows = await db
  .select({ booking: bookings, coachName: coaches.name, skateparkName: skateparks.name })
  .from(bookings)
  .innerJoin(coaches, eq(bookings.coachId, coaches.id))
  .leftJoin(skateparks, eq(bookings.skateparkId, skateparks.id))
  .where(conditions.length > 0 ? and(...conditions) : undefined)
  .orderBy(desc(bookings.createdAt))
return c.json(rows.map(r => ({ ...r.booking, coachName: r.coachName, skateparkName: r.skateparkName ?? null })))
```

- [ ] **Step 2: Update Booking interface in api.ts**

Add `skateparkName?: string | null` to the Booking interface.

- [ ] **Step 3: Add Park column to admin bookings table**

In `web/src/routes/admin/+page.svelte`, add a "Park" header and cell to the bookings table. Show park name if set, "—" otherwise.

- [ ] **Step 4: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add api/src/routes/admin.ts web/src/lib/api.ts web/src/routes/admin/+page.svelte
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "feat: show skatepark in admin bookings table"
```

---

### Task 12: TypeScript check + run svelte-check

**Files:** none (verification only)

- [ ] **Step 1: Run svelte-check**

```bash
cd web && npx svelte-check 2>&1 | grep -E "ERROR|COMPLETED"
```

Expected: `0 ERRORS`

- [ ] **Step 2: Fix any type errors found**

If errors, fix them in the relevant files and re-run.

- [ ] **Step 3: Final commit if fixes needed**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub add -u
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub commit -m "fix: type errors from svelte-check"
```
