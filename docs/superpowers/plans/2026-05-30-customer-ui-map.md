# Customer UI + Map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the NZ map using Leaflet with accurate dark-theme tiles and orange coach pins, redesign the landing page so coaches appear below the map, and add lat/lng to coaches to power click-anywhere spatial filtering.

**Architecture:** Add `latitude`/`longitude` (nullable doublePrecision) to the coaches DB table and expose them through the existing `db.select()` public API (no route changes needed). A new `web/src/lib/geo.ts` handles pure Haversine distance logic. `NZMap.svelte` is rebuilt as a Leaflet component using CartoDB Dark Matter tiles (matches dark theme) with custom orange pins, native zoom/pan, and click-to-filter. The landing page is restructured from a side-by-side grid into a vertical stack: hero → full-width map → coach grid below.

**Tech Stack:** SvelteKit 2, Svelte 5, Drizzle ORM, Hono, PostgreSQL 16, Leaflet 1.9.4, Vitest (new), CartoDB Dark Matter tiles

---

## File Map

| File | Action |
|------|--------|
| `web/package.json` | Add `leaflet`, `@types/leaflet`, `vitest` devDeps; add `"test"` script |
| `web/vitest.config.ts` | Create: Vitest config |
| `web/src/lib/geo.ts` | Create: `haversineKm` + `findNearest` utilities |
| `web/src/lib/geo.test.ts` | Create: unit tests for geo utilities |
| `api/src/db/schema.ts` | Add `latitude`, `longitude` (doublePrecision, nullable) to coaches |
| `api/src/routes/admin.ts` | Accept `latitude`/`longitude` in coach POST + PUT |
| `web/src/lib/api.ts` | Add `latitude: number \| null`, `longitude: number \| null` to Coach interface |
| `web/src/routes/admin/coaches/[id]/+page.server.ts` | Parse lat/lng from form; validate range |
| `web/src/routes/admin/coaches/[id]/+page.svelte` | Add lat/lng number inputs to edit form |
| `web/src/lib/components/NZMap.svelte` | Complete rewrite with Leaflet |
| `web/src/routes/+page.svelte` | Full redesign: hero + map section + coaches section below |

The public `/api/coaches` route already uses `db.select()` (selects all columns) so lat/lng will be returned automatically once added to the schema — no route changes needed there.

---

### Task 1: Vitest setup

**Files:**
- Modify: `web/package.json`
- Create: `web/vitest.config.ts`

- [ ] **Step 1: Install Vitest**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm install -D vitest
```

Expected: `added N packages` — no errors.

- [ ] **Step 2: Create vitest.config.ts**

Create `web/vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  }
})
```

- [ ] **Step 3: Add test script to package.json**

Edit `web/package.json` scripts section to add `"test"`:

```json
{
  "scripts": {
    "dev": "vite dev",
    "build": "vite build",
    "preview": "vite preview",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
    "test": "vitest run"
  }
}
```

- [ ] **Step 4: Commit**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
git add package.json package-lock.json vitest.config.ts
git commit -m "chore: add vitest for web unit testing"
```

---

### Task 2: Write failing geo tests

**Files:**
- Create: `web/src/lib/geo.test.ts`

- [ ] **Step 1: Create the test file**

Create `web/src/lib/geo.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { haversineKm, findNearest } from './geo.js'

describe('haversineKm', () => {
  it('returns 0 for the same point', () => {
    expect(haversineKm(-36.85, 174.77, -36.85, 174.77)).toBe(0)
  })

  it('returns ~2150km between Auckland and Sydney', () => {
    const km = haversineKm(-36.85, 174.77, -33.87, 151.21)
    expect(km).toBeGreaterThan(2100)
    expect(km).toBeLessThan(2200)
  })

  it('returns ~493km between Auckland and Wellington', () => {
    const km = haversineKm(-36.85, 174.77, -41.29, 174.78)
    expect(km).toBeGreaterThan(470)
    expect(km).toBeLessThan(520)
  })
})

describe('findNearest', () => {
  const coaches = [
    { id: 'auck', latitude: -36.85, longitude: 174.77, name: 'A', city: 'Auckland' },
    { id: 'wgtn', latitude: -41.29, longitude: 174.78, name: 'W', city: 'Wellington' },
    { id: 'chch', latitude: -43.53, longitude: 172.64, name: 'C', city: 'Christchurch' },
    { id: 'none', latitude: null,   longitude: null,   name: 'N', city: 'Unknown' },
  ]

  it('returns closest coach first when clicking near Auckland', () => {
    const result = findNearest(-37.0, 175.0, coaches as any, 150)
    expect(result[0].id).toBe('auck')
  })

  it('excludes coaches with no coordinates', () => {
    const result = findNearest(-36.85, 174.77, coaches as any, 9999)
    expect(result.find(c => c.id === 'none')).toBeUndefined()
  })

  it('excludes coaches outside radius', () => {
    const result = findNearest(-36.85, 174.77, coaches as any, 50)
    expect(result.length).toBe(1)
    expect(result[0].id).toBe('auck')
  })

  it('returns empty array when no coaches in radius', () => {
    const result = findNearest(-44.0, 170.0, coaches as any, 10)
    expect(result).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm test
```

Expected: FAIL — `Cannot find module './geo.js'`

- [ ] **Step 3: Commit**

```bash
git add src/lib/geo.test.ts
git commit -m "test: add failing tests for geo distance utilities"
```

---

### Task 3: Implement geo.ts

**Files:**
- Create: `web/src/lib/geo.ts`

- [ ] **Step 1: Create geo.ts**

Create `web/src/lib/geo.ts`:

```ts
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  if (lat1 === lat2 && lng1 === lng2) return 0
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function findNearest<T extends { latitude: number | null; longitude: number | null }>(
  clickLat: number,
  clickLng: number,
  coaches: T[],
  radiusKm: number
): T[] {
  return coaches
    .filter((c): c is T & { latitude: number; longitude: number } =>
      c.latitude !== null && c.longitude !== null
    )
    .map(c => ({ coach: c, km: haversineKm(clickLat, clickLng, c.latitude, c.longitude) }))
    .filter(({ km }) => km <= radiusKm)
    .sort((a, b) => a.km - b.km)
    .map(({ coach }) => coach)
}
```

- [ ] **Step 2: Run tests to verify all pass**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm test
```

Expected: 7 tests PASS.

- [ ] **Step 3: Commit**

```bash
git add src/lib/geo.ts
git commit -m "feat: haversine distance and findNearest geo utilities"
```

---

### Task 4: Add lat/lng to coaches schema + migrate

**Files:**
- Modify: `api/src/db/schema.ts`

- [ ] **Step 1: Update schema.ts**

Replace the full contents of `api/src/db/schema.ts`:

```ts
import {
  pgTable, uuid, varchar, text, boolean,
  timestamp, smallint, integer, time, date, doublePrecision
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 10 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const coaches = pgTable('coaches', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  bio: text('bio'),
  photoUrl: varchar('photo_url', { length: 500 }),
  city: varchar('city', { length: 100 }).notNull(),
  instagram: varchar('instagram', { length: 100 }),
  specialties: text('specialties').array().notNull().default([]),
  hourlyRate: integer('hourly_rate').notNull(),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const availabilitySlots = pgTable('availability_slots', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  dayOfWeek: smallint('day_of_week').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull()
})

export const groupLessons = pgTable('group_lessons', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  locationName: varchar('location_name', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(60),
  maxParticipants: integer('max_participants').notNull(),
  priceNzd: integer('price_nzd').notNull(),
  status: varchar('status', { length: 20 }).notNull().default('open'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const bookings = pgTable('bookings', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id).notNull(),
  groupLessonId: uuid('group_lesson_id').references(() => groupLessons.id),
  bookingType: varchar('booking_type', { length: 10 }).notNull(),
  parentName: varchar('parent_name', { length: 255 }).notNull(),
  parentEmail: varchar('parent_email', { length: 255 }).notNull(),
  childName: varchar('child_name', { length: 255 }).notNull(),
  childAge: smallint('child_age'),
  lessonDate: date('lesson_date'),
  startTime: time('start_time'),
  endTime: time('end_time'),
  shopifyDraftOrderId: varchar('shopify_draft_order_id', { length: 100 }),
  shopifyOrderId: varchar('shopify_order_id', { length: 100 }),
  shopifyOrderNumber: varchar('shopify_order_number', { length: 50 }),
  status: varchar('status', { length: 20 }).notNull().default('pending_payment'),
  notes: text('notes'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})
```

- [ ] **Step 2: Run migration**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/api
npm run migrate
```

Expected: Output includes adding `latitude` and `longitude` columns. No errors.

- [ ] **Step 3: Verify columns exist in DB**

```bash
psql postgres://coaching:coaching@localhost:5432/coaching_hub -c "\d coaches"
```

Expected: `latitude` (double precision, nullable) and `longitude` (double precision, nullable) appear in the table description.

- [ ] **Step 4: Commit**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub
git add api/src/db/schema.ts
git commit -m "feat: add latitude/longitude columns to coaches table"
```

---

### Task 5: Update admin API + admin coach edit form

**Files:**
- Modify: `api/src/routes/admin.ts`
- Modify: `web/src/lib/api.ts`
- Modify: `web/src/routes/admin/coaches/[id]/+page.server.ts`
- Modify: `web/src/routes/admin/coaches/[id]/+page.svelte`

- [ ] **Step 1: Update admin.ts — coach POST to accept lat/lng**

In `api/src/routes/admin.ts`, replace the `router.post('/coaches', ...)` handler:

```ts
router.post('/coaches', async (c) => {
  const body = await c.req.json<{
    name: string; bio?: string; photoUrl?: string; city: string
    instagram?: string; specialties?: string[]; hourlyRate: number
    email: string; password: string
    latitude?: number | null; longitude?: number | null
  }>()
  const passwordHash = await bcrypt.hash(body.password, 12)
  const [user] = await db.insert(users).values({
    email: body.email, passwordHash, role: 'coach'
  }).returning()
  const [coach] = await db.insert(coaches).values({
    userId: user.id, name: body.name, bio: body.bio ?? null,
    photoUrl: body.photoUrl ?? null, city: body.city,
    instagram: body.instagram ?? null, specialties: body.specialties ?? [],
    hourlyRate: body.hourlyRate,
    latitude: body.latitude ?? null,
    longitude: body.longitude ?? null,
  }).returning()
  return c.json(coach, 201)
})
```

- [ ] **Step 2: Update admin.ts — coach PUT type to include lat/lng**

In `api/src/routes/admin.ts`, replace the `router.put('/coaches/:id', ...)` handler:

```ts
router.put('/coaches/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<Partial<{
    name: string; bio: string; photoUrl: string; city: string
    instagram: string; specialties: string[]; hourlyRate: number; isActive: boolean
    latitude: number | null; longitude: number | null
  }>>()
  await db.update(coaches).set(body).where(eq(coaches.id, id))
  return c.json({ ok: true })
})
```

- [ ] **Step 3: Update Coach interface in web/src/lib/api.ts**

In `web/src/lib/api.ts`, replace the Coach interface:

```ts
export interface Coach {
  id: string; userId: string; name: string; bio: string | null
  photoUrl: string | null; city: string; instagram: string | null
  specialties: string[]; hourlyRate: number; isActive: boolean; createdAt: string
  latitude: number | null; longitude: number | null
}
```

- [ ] **Step 4: Update adminUpdateCoach type in api.ts**

In `web/src/lib/api.ts`, replace the `adminUpdateCoach` call signature:

```ts
adminUpdateCoach: (id: string, data: Partial<Coach & { latitude: number | null; longitude: number | null }>, cookie: string) =>
  apiFetch<void>(`/api/admin/coaches/${id}`, {
    method: 'PUT', body: JSON.stringify(data)
  }, cookie),
```

The existing `Partial<Coach>` already covers this since Coach now includes lat/lng — no actual change needed if you already updated the interface in Step 3. Verify the signature still compiles.

- [ ] **Step 5: Update admin coach edit server**

Replace the full contents of `web/src/routes/admin/coaches/[id]/+page.server.ts`:

```ts
import type { PageServerLoad, Actions } from './$types'
import { redirect, fail, error } from '@sveltejs/kit'
import { api } from '$lib/api.js'

export const load: PageServerLoad = async ({ locals, cookies, params }) => {
  if (!locals.user || locals.user.role !== 'admin') {
    redirect(302, '/login')
  }
  const cookie = cookies.get('session') ?? ''
  const coaches = await api.adminGetCoaches(cookie)
  const coach = coaches.find((c) => c.id === params.id)
  if (!coach) {
    error(404, 'Coach not found')
  }
  return { coach }
}

export const actions: Actions = {
  update: async ({ request, cookies, locals, params }) => {
    if (!locals.user || locals.user.role !== 'admin') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const data = await request.formData()

    const name = (data.get('name') as string | null)?.trim()
    const city = (data.get('city') as string | null)?.trim()
    const hourlyRateDollars = parseFloat((data.get('hourlyRate') as string) ?? '0')
    const bio = (data.get('bio') as string | null)?.trim() || null
    const photoUrl = (data.get('photoUrl') as string | null)?.trim() || null
    const instagram = (data.get('instagram') as string | null)?.trim() || null
    const specialtiesRaw = (data.get('specialties') as string | null)?.trim() ?? ''
    const isActive = data.get('isActive') === 'on'
    const latRaw = (data.get('latitude') as string | null)?.trim()
    const lngRaw = (data.get('longitude') as string | null)?.trim()
    const latitude = latRaw ? parseFloat(latRaw) : null
    const longitude = lngRaw ? parseFloat(lngRaw) : null

    if (!name || !city) {
      return fail(400, { error: 'Name and city are required.' })
    }
    if (isNaN(hourlyRateDollars) || hourlyRateDollars < 0) {
      return fail(400, { error: 'Hourly rate must be a valid number.' })
    }
    if (latitude !== null && (isNaN(latitude) || latitude < -90 || latitude > 90)) {
      return fail(400, { error: 'Latitude must be between -90 and 90.' })
    }
    if (longitude !== null && (isNaN(longitude) || longitude < -180 || longitude > 180)) {
      return fail(400, { error: 'Longitude must be between -180 and 180.' })
    }

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : []
    const hourlyRate = Math.round(hourlyRateDollars * 100)

    try {
      await api.adminUpdateCoach(
        params.id,
        { name, city, hourlyRate, bio, photoUrl, instagram, specialties, isActive, latitude, longitude },
        cookie
      )
      return { success: 'Coach updated successfully.' }
    } catch (e) {
      return fail(400, { error: String(e) })
    }
  }
}
```

- [ ] **Step 6: Add lat/lng fields to admin coach edit form**

Replace the full contents of `web/src/routes/admin/coaches/[id]/+page.svelte`:

```svelte
<script lang="ts">
  import type { PageData, ActionData } from './$types'
  import { enhance } from '$app/forms'

  let { data, form }: { data: PageData; form: ActionData } = $props()

  let coach = $derived(data.coach)
</script>

<div class="page-header">
  <a href="/admin/coaches" style="font-size: var(--text-sm); color: var(--color-text-muted);">&larr; Back to coaches</a>
  <h1 style="margin-top: 8px;">Edit Coach</h1>
  <p>{coach.name}</p>
</div>

{#if form?.error}
  <div class="alert alert-error">{form.error}</div>
{/if}
{#if form?.success}
  <div class="alert alert-success">{form.success}</div>
{/if}

<div class="form-panel">
  <form method="POST" action="?/update" use:enhance>
    <div class="field">
      <label class="label" for="name">Name *</label>
      <input id="name" name="name" type="text" value={coach.name} required />
    </div>
    <div class="field">
      <label class="label" for="city">City *</label>
      <input id="city" name="city" type="text" value={coach.city} required />
    </div>
    <div class="field">
      <label class="label" for="hourlyRate">Hourly Rate (NZD) *</label>
      <input
        id="hourlyRate"
        name="hourlyRate"
        type="number"
        min="0"
        step="0.01"
        value={(coach.hourlyRate / 100).toFixed(2)}
        required
      />
    </div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="field">
        <label class="label" for="latitude">Latitude</label>
        <input
          id="latitude"
          name="latitude"
          type="number"
          step="0.000001"
          min="-90"
          max="90"
          value={coach.latitude ?? ''}
          placeholder="-41.286"
        />
      </div>
      <div class="field">
        <label class="label" for="longitude">Longitude</label>
        <input
          id="longitude"
          name="longitude"
          type="number"
          step="0.000001"
          min="-180"
          max="180"
          value={coach.longitude ?? ''}
          placeholder="174.776"
        />
      </div>
    </div>
    <p style="font-size:var(--text-xs); color:var(--color-text-dim); margin:-8px 0 20px;">
      Get coordinates from Google Maps: right-click a location → copy lat/lng.
    </p>
    <div class="field">
      <label class="label" for="bio">Bio</label>
      <textarea id="bio" name="bio" rows="4">{coach.bio ?? ''}</textarea>
    </div>
    <div class="field">
      <label class="label" for="photoUrl">Photo URL</label>
      <input id="photoUrl" name="photoUrl" type="text" value={coach.photoUrl ?? ''} />
    </div>
    <div class="field">
      <label class="label" for="instagram">Instagram handle</label>
      <input id="instagram" name="instagram" type="text" value={coach.instagram ?? ''} />
    </div>
    <div class="field">
      <label class="label" for="specialties">Specialties (comma-separated)</label>
      <input
        id="specialties"
        name="specialties"
        type="text"
        value={coach.specialties.join(', ')}
        placeholder="e.g. Beginner, Tricks, Competition"
      />
    </div>
    <div class="field" style="display:flex; align-items:center; gap:10px;">
      <input
        id="isActive"
        name="isActive"
        type="checkbox"
        style="width:auto;"
        checked={coach.isActive}
      />
      <label for="isActive" style="margin:0; font-size: var(--text-sm); color: var(--color-text-muted);">Active</label>
    </div>
    <button class="btn btn-primary" type="submit">Save Changes</button>
  </form>
</div>
```

- [ ] **Step 7: Run type check**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm run check
```

Expected: No errors.

- [ ] **Step 8: Commit**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub
git add api/src/routes/admin.ts web/src/lib/api.ts \
  web/src/routes/admin/coaches/[id]/+page.server.ts \
  web/src/routes/admin/coaches/[id]/+page.svelte
git commit -m "feat: lat/lng on admin coach edit + API types updated"
```

---

### Task 6: Install Leaflet + rebuild NZMap

**Files:**
- Modify: `web/package.json` (add leaflet + @types/leaflet)
- Rewrite: `web/src/lib/components/NZMap.svelte`

- [ ] **Step 1: Install Leaflet**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm install leaflet
npm install -D @types/leaflet
```

Expected: No errors.

- [ ] **Step 2: Rewrite NZMap.svelte**

Replace the full contents of `web/src/lib/components/NZMap.svelte`:

```svelte
<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { findNearest } from '$lib/geo.js'
  import type { Coach } from '$lib/api.js'

  interface Props {
    coaches: Coach[]
    onFilter: (coaches: Coach[] | null) => void
  }

  let { coaches, onFilter }: Props = $props()

  let mapEl: HTMLDivElement
  let leafletMap: any
  let clickCircle: any
  let isFiltered = $state(false)

  onMount(async () => {
    const L = (await import('leaflet')).default

    leafletMap = L.map(mapEl, {
      center: [-41.2, 172.5],
      zoom: 5,
      scrollWheelZoom: true,
      minZoom: 4,
      maxZoom: 14,
      maxBounds: [[-52, 160], [-33, 185]],
    })

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(leafletMap)

    const makeIcon = (name: string, city: string) =>
      L.divIcon({
        className: '',
        html: `<div class="coach-pin" title="${name} — ${city}"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
        popupAnchor: [0, -12],
      })

    coaches
      .filter(c => c.latitude != null && c.longitude != null)
      .forEach(coach => {
        L.marker([coach.latitude!, coach.longitude!], { icon: makeIcon(coach.name, coach.city) })
          .bindTooltip(
            `<strong>${coach.name}</strong><span>${coach.city}</span>`,
            { direction: 'top', offset: [0, -12], className: 'map-tooltip' }
          )
          .addTo(leafletMap)
      })

    leafletMap.on('click', (e: any) => {
      const { lat, lng } = e.latlng
      if (clickCircle) clickCircle.remove()
      clickCircle = L.circle([lat, lng], {
        radius: 80000,
        color: '#FF4D00',
        fillColor: '#FF4D00',
        fillOpacity: 0.07,
        weight: 1.5,
        dashArray: '5 5',
      }).addTo(leafletMap)
      isFiltered = true
      const nearest = findNearest(lat, lng, coaches, 80)
      onFilter(nearest)
    })
  })

  onDestroy(() => {
    if (leafletMap) leafletMap.remove()
  })

  function clearFilter() {
    if (clickCircle) { clickCircle.remove(); clickCircle = null }
    isFiltered = false
    onFilter(null)
  }
</script>

<svelte:head>
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
    crossorigin=""
  />
</svelte:head>

<div class="map-wrap">
  <div bind:this={mapEl} class="map-el"></div>
  {#if isFiltered}
    <button class="clear-btn" onclick={clearFilter}>
      Clear selection
    </button>
  {/if}
</div>

<style>
  .map-wrap {
    position: relative;
    border-radius: var(--radius-lg);
    overflow: hidden;
    border: 1px solid var(--color-border);
  }

  .map-el {
    height: 500px;
    width: 100%;
  }

  .clear-btn {
    position: absolute;
    bottom: 16px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    background: rgba(20, 20, 20, 0.85);
    color: var(--color-text-muted);
    border: 1px solid var(--color-border);
    border-radius: 999px;
    padding: 8px 20px;
    font-size: var(--text-sm);
    font-family: var(--font);
    cursor: pointer;
    backdrop-filter: blur(8px);
    transition: color 0.15s, border-color 0.15s;
    white-space: nowrap;
  }

  .clear-btn:hover {
    color: var(--color-text);
    border-color: var(--color-text-muted);
  }

  :global(.leaflet-control-zoom) {
    border: 1px solid #2a2a2a !important;
    border-radius: 8px !important;
    overflow: hidden;
  }

  :global(.leaflet-control-zoom a) {
    background: #141414 !important;
    color: #f0f0f0 !important;
    border-color: #2a2a2a !important;
    line-height: 28px !important;
    width: 28px !important;
    height: 28px !important;
    font-size: 16px !important;
  }

  :global(.leaflet-control-zoom a:hover) {
    background: #1c1c1c !important;
    color: #FF4D00 !important;
  }

  :global(.leaflet-control-attribution) {
    background: rgba(0, 0, 0, 0.55) !important;
    color: #484848 !important;
    font-size: 10px !important;
  }

  :global(.leaflet-control-attribution a) {
    color: #555 !important;
  }

  :global(.coach-pin) {
    width: 14px;
    height: 14px;
    background: #FF4D00;
    border-radius: 50%;
    border: 2.5px solid #fff;
    box-shadow: 0 0 0 3px rgba(255, 77, 0, 0.25), 0 2px 8px rgba(0, 0, 0, 0.6);
    cursor: pointer;
    transition: transform 0.15s;
  }

  :global(.coach-pin:hover) {
    transform: scale(1.35);
  }

  :global(.map-tooltip.leaflet-tooltip) {
    background: #141414 !important;
    border: 1px solid #2a2a2a !important;
    border-radius: 8px !important;
    color: #f0f0f0 !important;
    padding: 8px 12px !important;
    font-family: Inter, system-ui, sans-serif !important;
    font-size: 13px !important;
    box-shadow: 0 4px 24px rgba(0,0,0,0.5) !important;
    line-height: 1.4;
  }

  :global(.map-tooltip.leaflet-tooltip strong) {
    display: block;
    font-weight: 700;
  }

  :global(.map-tooltip.leaflet-tooltip span) {
    display: block;
    font-size: 11px;
    color: #808080;
    margin-top: 2px;
  }

  :global(.map-tooltip.leaflet-tooltip-top::before) {
    display: none !important;
  }
</style>
```

- [ ] **Step 3: Run type check**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm run check
```

Expected: No errors.

- [ ] **Step 4: Commit**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub
git add web/package.json web/package-lock.json web/src/lib/components/NZMap.svelte
git commit -m "feat: rebuild NZMap with Leaflet dark tiles, coach pins, click-to-filter"
```

---

### Task 7: Redesign landing page

**Files:**
- Rewrite: `web/src/routes/+page.svelte`

- [ ] **Step 1: Rewrite +page.svelte**

Replace the full contents of `web/src/routes/+page.svelte`:

```svelte
<script lang="ts">
  import type { PageData } from './$types'
  import NZMap from '$lib/components/NZMap.svelte'
  import CoachCard from '$lib/components/CoachCard.svelte'
  import type { Coach } from '$lib/api.js'

  let { data }: { data: PageData } = $props()

  let allCoaches: Coach[] = $derived(data.coaches ?? [])

  // null = no filter active; Coach[] = filtered result from map click
  let filterResult = $state<Coach[] | null>(null)

  let filterActive = $derived(filterResult !== null)
  let displayCoaches = $derived(filterResult ?? allCoaches)

  function handleFilter(coaches: Coach[] | null) {
    filterResult = coaches
  }
</script>

<svelte:head>
  <title>Sleeper Coaching — Find a scooter coach near you</title>
  <meta name="description" content="Book a scooter coaching lesson with a sponsored Sleeper rider near you." />
</svelte:head>

<div class="page">

  <!-- Hero -->
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-badge">Sleeper Scooters</div>
      <h1>Find your kid<br />a scooter coach</h1>
      <p class="hero-sub">
        Book a private or group lesson with a sponsored Sleeper rider near you.
        Real coaching, real progression.
      </p>
      <a href="#find" class="btn btn-primary hero-cta">Find a coach</a>
      <div class="trust-strip">
        <span>Private lessons</span>
        <span class="dot">·</span>
        <span>Group sessions</span>
        <span class="dot">·</span>
        <span>All skill levels</span>
      </div>
    </div>
  </section>

  <!-- Map -->
  <section class="map-section" id="find">
    <div class="container">
      <div class="section-head">
        <h2>Find a coach near you</h2>
        <p>Click anywhere on the map to see coaches in that area</p>
      </div>
      <NZMap coaches={allCoaches} onFilter={handleFilter} />
    </div>
  </section>

  <!-- Coaches -->
  <section class="coaches-section">
    <div class="container">
      <div class="coaches-head">
        {#if filterActive}
          <h2>
            {displayCoaches.length}
            {displayCoaches.length === 1 ? 'coach' : 'coaches'} near your selection
          </h2>
        {:else}
          <h2>All coaches</h2>
        {/if}
      </div>

      {#if displayCoaches.length > 0}
        <div class="coaches-grid">
          {#each displayCoaches as coach (coach.id)}
            <CoachCard {coach} />
          {/each}
        </div>
      {:else if filterActive}
        <div class="empty-state">
          <p>No coaches in this area yet.</p>
          <p>Try clicking a different spot, or clear your selection to see everyone.</p>
        </div>
      {:else}
        <div class="empty-state">
          <p>No coaches available yet — check back soon.</p>
        </div>
      {/if}
    </div>
  </section>

</div>

<style>
  .page {
    min-height: 100vh;
  }

  /* ---- Hero ---- */
  .hero {
    min-height: 88vh;
    display: flex;
    align-items: center;
    background:
      radial-gradient(ellipse 70% 60% at 65% 40%, rgba(255, 77, 0, 0.11) 0%, transparent 65%),
      radial-gradient(ellipse 40% 40% at 25% 75%, rgba(255, 77, 0, 0.05) 0%, transparent 60%),
      var(--color-bg);
    border-bottom: 1px solid var(--color-border);
  }

  .hero-inner {
    max-width: 720px;
    margin: 0 auto;
    padding: 80px 24px;
    text-align: center;
  }

  .hero-badge {
    display: inline-flex;
    align-items: center;
    padding: 5px 16px;
    border: 1px solid var(--color-border);
    border-radius: 999px;
    font-size: var(--text-xs);
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    margin-bottom: 32px;
  }

  .hero h1 {
    font-size: clamp(3rem, 9vw, 5.5rem);
    font-weight: 800;
    line-height: 1.0;
    letter-spacing: -0.04em;
    margin-bottom: 24px;
    color: var(--color-text);
  }

  .hero-sub {
    font-size: var(--text-lg);
    color: var(--color-text-muted);
    max-width: 500px;
    margin: 0 auto 40px;
    line-height: 1.7;
  }

  .hero-cta {
    font-size: var(--text-base);
    padding: 16px 40px;
  }

  .trust-strip {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 32px;
    font-size: var(--text-sm);
    color: var(--color-text-dim);
  }

  .dot {
    color: var(--color-border);
  }

  /* ---- Shared ---- */
  .container {
    max-width: 1100px;
    margin: 0 auto;
    padding: 0 24px;
  }

  /* ---- Map section ---- */
  .map-section {
    padding: 80px 0 48px;
  }

  .section-head {
    margin-bottom: 24px;
  }

  .section-head h2 {
    font-size: var(--text-2xl);
    font-weight: 700;
    letter-spacing: -0.03em;
    margin-bottom: 6px;
  }

  .section-head p {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  /* ---- Coaches section ---- */
  .coaches-section {
    padding: 48px 0 100px;
  }

  .coaches-head {
    margin-bottom: 28px;
  }

  .coaches-head h2 {
    font-size: var(--text-xl);
    font-weight: 700;
    letter-spacing: -0.02em;
  }

  .coaches-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 24px;
  }

  .empty-state {
    padding: 64px 24px;
    text-align: center;
    color: var(--color-text-muted);
    border: 1px dashed var(--color-border);
    border-radius: var(--radius-lg);
  }

  .empty-state p + p {
    margin-top: 8px;
    font-size: var(--text-sm);
    color: var(--color-text-dim);
  }

  @media (max-width: 700px) {
    .coaches-grid {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 480px) {
    .coaches-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
```

- [ ] **Step 2: Run type check**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub/web
npm run check
```

Expected: No errors.

- [ ] **Step 3: Run tests**

```bash
npm test
```

Expected: 7 tests PASS.

- [ ] **Step 4: Manual smoke test**

Ensure API and web are running:
- API: `cd api && npm run dev` → listens on port 3001
- Web: `cd web && npm run dev` → listens on port 5173

Open `http://localhost:5173` and verify:
1. Hero is full-viewport with large text, trust strip ("Private lessons · Group sessions · All skill levels"), orange CTA button
2. Scrolling down reveals "Find a coach near you" heading, then the dark map
3. Map shows NZ geography in dark tiles (dark grey/black land)
4. Scroll wheel zooms the map; click-drag pans
5. Clicking anywhere on the map shows an orange dashed circle and updates the coaches section below with "N coaches near your selection"
6. "Clear selection" button appears overlaid at bottom-centre of map after clicking
7. Clicking "Clear selection" removes the circle and shows "All coaches"
8. Coaches appear in a grid **below** the map — never beside it
9. On mobile width (resize browser to 480px): coaches grid becomes single column

- [ ] **Step 5: Commit**

```bash
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub
git add web/src/routes/+page.svelte
git commit -m "feat: redesign landing page — hero polish, map full-width, coaches below"
```

---

## Self-Review

**Spec coverage:**
- ✅ Landing page redesign (premium hero, trust strip, better spacing)
- ✅ NZ map uses real tile data (CartoDB Dark Matter) — no more random blobs
- ✅ Map zoom/pan — Leaflet native
- ✅ Click anywhere to find nearest coaches — `findNearest` in geo.ts via Haversine
- ✅ Beautiful, minimal, single-colour aesthetic — dark tiles match site theme, orange pins
- ✅ Coaches below map, not side by side
- ✅ Lat/lng on coaches schema
- ✅ Admin can set lat/lng on coach edit form

**No placeholders** — all steps have complete code.

**Type consistency:**
- `Coach` interface gains `latitude: number | null; longitude: number | null` in Task 5, used in NZMap Task 6 ✓
- `findNearest<T extends { latitude: number | null; longitude: number | null }>` defined in Task 3, called with `coaches: Coach[]` in Task 6 ✓
- `onFilter: (coaches: Coach[] | null) => void` in NZMap Task 6, consumed as `handleFilter` in landing page Task 7 ✓
- `clearFilter()` is internal to NZMap — no leaking interface ✓
