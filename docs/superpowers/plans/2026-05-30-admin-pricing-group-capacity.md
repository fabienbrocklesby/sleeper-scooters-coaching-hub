# Admin Pricing + Group Capacity — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace single `hourlyRate` with admin-controlled `privateRateNzd` + `groupRateNzd`, add coach-controlled `groupMaxParticipants` capped at 8.

**Architecture:** Schema change (3 column additions, 1 removal) + API route updates + web type + UI updates across admin, coach, and customer pages. All changes are in-place — no new files, no new routes.

**Tech Stack:** Drizzle ORM (drizzle-kit push), Hono API, SvelteKit 5 with Svelte 5 runes.

---

### Task 1: DB schema + backend API

**Files:**
- Modify: `api/src/db/schema.ts`
- Modify: `api/src/routes/admin.ts`
- Modify: `api/src/routes/coach.ts`
- Modify: `api/src/routes/bookings.ts`

- [ ] **Step 1: Update coaches table schema**

In `api/src/db/schema.ts`, replace the `hourlyRate` line and add new fields:

```ts
// Remove this line:
hourlyRate: integer('hourly_rate').notNull(), // NZD cents

// Add these lines in its place:
privateRateNzd: integer('private_rate_nzd').notNull().default(0), // NZD cents
groupRateNzd: integer('group_rate_nzd').notNull().default(0),     // NZD cents
groupMaxParticipants: smallint('group_max_participants').notNull().default(8),
```

The imports line at the top already includes `smallint` and `integer`, so no import changes needed.

Full updated coaches table definition:
```ts
export const coaches = pgTable('coaches', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  bio: text('bio'),
  photoUrl: varchar('photo_url', { length: 500 }),
  city: varchar('city', { length: 100 }).notNull(),
  instagram: varchar('instagram', { length: 100 }),
  specialties: text('specialties').array().notNull().default([]),
  privateRateNzd: integer('private_rate_nzd').notNull().default(0),
  groupRateNzd: integer('group_rate_nzd').notNull().default(0),
  groupMaxParticipants: smallint('group_max_participants').notNull().default(8),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})
```

- [ ] **Step 2: Run database migration**

```bash
cd /path/to/sleeper-scooters-coaching-hub/api
echo "y" | npx drizzle-kit push
```

Expected: Drizzle adds the 3 new columns and drops `hourly_rate`. If it prompts about data loss, answer `y`.

If the `echo "y"` pipe doesn't work, run: `npx drizzle-kit push --force`

- [ ] **Step 3: Update admin routes**

In `api/src/routes/admin.ts`, update the POST `/coaches` body type and insert:

```ts
router.post('/coaches', async (c) => {
  const body = await c.req.json<{
    name: string; bio?: string; photoUrl?: string; city: string
    instagram?: string; specialties?: string[]
    privateRateNzd: number; groupRateNzd: number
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
    privateRateNzd: body.privateRateNzd,
    groupRateNzd: body.groupRateNzd,
    latitude: body.latitude ?? null,
    longitude: body.longitude ?? null,
  }).returning()
  return c.json(coach, 201)
})
```

Update the PUT `/coaches/:id` body type:

```ts
router.put('/coaches/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<Partial<{
    name: string; bio: string; photoUrl: string; city: string
    instagram: string; specialties: string[]
    privateRateNzd: number; groupRateNzd: number
    isActive: boolean
    latitude: number | null; longitude: number | null
  }>>()
  await db.update(coaches).set(body).where(eq(coaches.id, id))
  return c.json({ ok: true })
})
```

- [ ] **Step 4: Update coach self-edit route**

In `api/src/routes/coach.ts`, update `PUT /me` to accept and clamp `groupMaxParticipants`:

```ts
router.put('/me', async (c) => {
  const coach = await getCoachForUser(c.get('userId'))
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  const { bio, photoUrl, instagram, specialties, groupMaxParticipants } = await c.req.json<{
    bio?: string; photoUrl?: string; instagram?: string; specialties?: string[]
    groupMaxParticipants?: number
  }>()
  const maxP = groupMaxParticipants !== undefined
    ? Math.min(Math.max(1, Math.round(groupMaxParticipants)), 8)
    : undefined
  await db.update(coaches)
    .set({
      bio,
      photoUrl,
      instagram,
      specialties: specialties ?? coach.specialties,
      ...(maxP !== undefined ? { groupMaxParticipants: maxP } : {})
    })
    .where(eq(coaches.id, coach.id))
  return c.json({ ok: true })
})
```

- [ ] **Step 5: Update bookings route**

In `api/src/routes/bookings.ts`, change line 31 from `let priceNzd = coach.hourlyRate` to:

```ts
let priceNzd = coach.privateRateNzd
```

- [ ] **Step 6: Write and run tests**

Add a test to `api/tests/coach-capacity.test.ts`:

```ts
import { describe, it, expect } from 'vitest'

function clampGroupMax(n: number): number {
  return Math.min(Math.max(1, Math.round(n)), 8)
}

describe('groupMaxParticipants clamping', () => {
  it('clamps to 8 max', () => {
    expect(clampGroupMax(10)).toBe(8)
    expect(clampGroupMax(8)).toBe(8)
  })
  it('clamps to 1 min', () => {
    expect(clampGroupMax(0)).toBe(1)
    expect(clampGroupMax(-5)).toBe(1)
  })
  it('rounds fractional values', () => {
    expect(clampGroupMax(5.7)).toBe(6)
    expect(clampGroupMax(3.2)).toBe(3)
  })
  it('passes valid values through', () => {
    expect(clampGroupMax(4)).toBe(4)
    expect(clampGroupMax(1)).toBe(1)
  })
})
```

Run: `cd api && npm test`
Expected: all existing tests pass + 4 new tests pass.

- [ ] **Step 7: Verify TypeScript compiles**

```bash
cd api && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 8: Commit**

```bash
git add api/src/db/schema.ts api/src/routes/admin.ts api/src/routes/coach.ts api/src/routes/bookings.ts api/tests/coach-capacity.test.ts
git commit -m "feat: replace hourlyRate with privateRateNzd/groupRateNzd, add groupMaxParticipants"
```

---

### Task 2: Web — Update Coach type and API client

**Files:**
- Modify: `web/src/lib/api.ts`

- [ ] **Step 1: Update Coach interface**

In `web/src/lib/api.ts`, update the `Coach` interface — remove `hourlyRate`, add the three new fields:

```ts
export interface Coach {
  id: string; userId: string; name: string; bio: string | null
  photoUrl: string | null; city: string; instagram: string | null
  specialties: string[]; isActive: boolean; createdAt: string
  latitude: number | null; longitude: number | null
  privateRateNzd: number; groupRateNzd: number; groupMaxParticipants: number
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd web && npx tsc --noEmit
```

Expected: TypeScript errors will appear because consumers of `Coach.hourlyRate` no longer exist on the type. This is intentional — these will be fixed in Tasks 3 and 4. If the only errors are "property 'hourlyRate' does not exist", that's expected and correct at this stage.

- [ ] **Step 3: Commit**

```bash
git add web/src/lib/api.ts
git commit -m "refactor: update Coach interface to use new rate fields"
```

---

### Task 3: Admin UI — Coach list, create, and edit

**Files:**
- Modify: `web/src/routes/admin/coaches/+page.svelte`
- Modify: `web/src/routes/admin/coaches/+page.server.ts`
- Modify: `web/src/routes/admin/coaches/[id]/+page.svelte`
- Modify: `web/src/routes/admin/coaches/[id]/+page.server.ts`

- [ ] **Step 1: Update admin coaches list table**

In `web/src/routes/admin/coaches/+page.svelte`, update the table header:

```svelte
<thead>
  <tr>
    <th>Name</th>
    <th>City</th>
    <th>Private (NZD)</th>
    <th>Group (NZD)</th>
    <th>Status</th>
    <th>Actions</th>
  </tr>
</thead>
```

Update the table row:

```svelte
<td>${(coach.privateRateNzd / 100).toFixed(2)}</td>
<td>${(coach.groupRateNzd / 100).toFixed(2)}</td>
```

- [ ] **Step 2: Update add-coach form in list page**

In `web/src/routes/admin/coaches/+page.svelte`, replace the single `hourlyRate` field with two fields in the create form:

```svelte
<div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
  <div class="field">
    <label class="label" for="privateRateNzd">Private rate (NZD) *</label>
    <input id="privateRateNzd" name="privateRateNzd" type="number" min="0" step="0.01" required />
  </div>
  <div class="field">
    <label class="label" for="groupRateNzd">Group rate (NZD) *</label>
    <input id="groupRateNzd" name="groupRateNzd" type="number" min="0" step="0.01" required />
  </div>
</div>
```

- [ ] **Step 3: Update admin coaches list server action**

In `web/src/routes/admin/coaches/+page.server.ts`, update the `create` action:

Replace:
```ts
const hourlyRateDollars = parseFloat((data.get('hourlyRate') as string) ?? '0')
```

With:
```ts
const privateRateDollars = parseFloat((data.get('privateRateNzd') as string) ?? '0')
const groupRateDollars = parseFloat((data.get('groupRateNzd') as string) ?? '0')
```

Replace the validation:
```ts
if (isNaN(hourlyRateDollars) || hourlyRateDollars < 0) {
  return fail(400, { error: 'Hourly rate must be a valid number.' })
}
```

With:
```ts
if (isNaN(privateRateDollars) || privateRateDollars < 0) {
  return fail(400, { error: 'Private rate must be a valid number.' })
}
if (isNaN(groupRateDollars) || groupRateDollars < 0) {
  return fail(400, { error: 'Group rate must be a valid number.' })
}
```

Replace:
```ts
const hourlyRate = Math.round(hourlyRateDollars * 100)
```

With:
```ts
const privateRateNzd = Math.round(privateRateDollars * 100)
const groupRateNzd = Math.round(groupRateDollars * 100)
```

Update the `api.adminCreateCoach` call — replace `hourlyRate` with the two new fields:
```ts
await api.adminCreateCoach(
  { name, email, password, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive },
  cookie
)
```

- [ ] **Step 4: Update admin coach edit form**

In `web/src/routes/admin/coaches/[id]/+page.svelte`, replace the `hourlyRate` field with two fields:

```svelte
<div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
  <div class="field">
    <label class="label" for="privateRateNzd">Private rate (NZD) *</label>
    <input
      id="privateRateNzd"
      name="privateRateNzd"
      type="number"
      min="0"
      step="0.01"
      value={(coach.privateRateNzd / 100).toFixed(2)}
      required
    />
  </div>
  <div class="field">
    <label class="label" for="groupRateNzd">Group rate (NZD) *</label>
    <input
      id="groupRateNzd"
      name="groupRateNzd"
      type="number"
      min="0"
      step="0.01"
      value={(coach.groupRateNzd / 100).toFixed(2)}
      required
    />
  </div>
</div>
```

- [ ] **Step 5: Update admin coach edit server action**

In `web/src/routes/admin/coaches/[id]/+page.server.ts`, make the following changes in the `update` action:

Replace:
```ts
const hourlyRateDollars = parseFloat((data.get('hourlyRate') as string) ?? '0')
```
With:
```ts
const privateRateDollars = parseFloat((data.get('privateRateNzd') as string) ?? '0')
const groupRateDollars = parseFloat((data.get('groupRateNzd') as string) ?? '0')
```

Replace the validation block:
```ts
if (isNaN(hourlyRateDollars) || hourlyRateDollars < 0) {
  return fail(400, { error: 'Hourly rate must be a valid number.' })
}
```
With:
```ts
if (isNaN(privateRateDollars) || privateRateDollars < 0) {
  return fail(400, { error: 'Private rate must be a valid number.' })
}
if (isNaN(groupRateDollars) || groupRateDollars < 0) {
  return fail(400, { error: 'Group rate must be a valid number.' })
}
```

Replace:
```ts
const hourlyRate = Math.round(hourlyRateDollars * 100)
```
With:
```ts
const privateRateNzd = Math.round(privateRateDollars * 100)
const groupRateNzd = Math.round(groupRateDollars * 100)
```

Update the `api.adminUpdateCoach` call — replace `hourlyRate` with the two new fields:
```ts
await api.adminUpdateCoach(
  params.id,
  { name, city, privateRateNzd, groupRateNzd, bio, photoUrl, instagram, specialties, isActive, latitude, longitude },
  cookie
)
```

- [ ] **Step 6: Verify TypeScript for admin pages**

```bash
cd web && npx tsc --noEmit 2>&1 | grep -E "(admin|api\.ts)"
```

Expected: no errors in admin files.

- [ ] **Step 7: Commit**

```bash
git add web/src/routes/admin/coaches/+page.svelte web/src/routes/admin/coaches/+page.server.ts \
        web/src/routes/admin/coaches/[id]/+page.svelte web/src/routes/admin/coaches/[id]/+page.server.ts
git commit -m "feat: admin UI uses privateRateNzd and groupRateNzd instead of hourlyRate"
```

---

### Task 4: Coach profile + customer-facing display

**Files:**
- Modify: `web/src/routes/coach/profile/+page.svelte`
- Modify: `web/src/routes/coach/profile/+page.server.ts`
- Modify: `web/src/lib/components/CoachCard.svelte`
- Modify: `web/src/routes/coaches/[id]/+page.svelte`

- [ ] **Step 1: Update coach profile page**

In `web/src/routes/coach/profile/+page.svelte`:

Remove the `hourlyRateDisplay` derived value:
```svelte
let hourlyRateDisplay = $derived(
  form?.hourlyRate != null
    ? form.hourlyRate
    : (profile.hourlyRate / 100).toFixed(2)
)
```

Remove the entire hourlyRate `<div class="field">` block:
```svelte
<div class="field">
  <label class="label" for="hourlyRate">Hourly rate (NZD $)</label>
  <input
    id="hourlyRate"
    name="hourlyRate"
    type="number"
    min="0"
    step="0.01"
    placeholder="e.g. 60.00"
    value={hourlyRateDisplay}
  />
  <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
    Enter rate in dollars. E.g. enter 60 for $60.00/hr NZD.
  </p>
</div>
```

Add a `groupMaxParticipants` field after the `isActive` toggle:

```svelte
<div class="field">
  <label class="label" for="groupMaxParticipants">Group lesson max participants</label>
  <input
    id="groupMaxParticipants"
    name="groupMaxParticipants"
    type="number"
    min="1"
    max="8"
    value={form?.groupMaxParticipants ?? profile.groupMaxParticipants}
  />
  <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 4px;">
    Maximum 8 participants per group session.
  </p>
</div>
```

- [ ] **Step 2: Update coach profile server action**

In `web/src/routes/coach/profile/+page.server.ts`, update the `default` action:

Remove all `hourlyRate` references:
- Remove: `const hourlyRateInput = parseFloat(formData.get('hourlyRate') as string)`
- Remove: `hourlyRate: isNaN(hourlyRateInput) ? undefined : hourlyRateInput,` from `formValues`
- Remove: the `if (isNaN(hourlyRateInput) || hourlyRateInput < 0)` validation block
- Remove: `const hourlyRate = Math.round(hourlyRateInput * 100)` 

Add `groupMaxParticipants` parsing:
```ts
const groupMaxParticipantsRaw = parseInt(formData.get('groupMaxParticipants') as string, 10)
const groupMaxParticipants = isNaN(groupMaxParticipantsRaw)
  ? 8
  : Math.min(Math.max(1, groupMaxParticipantsRaw), 8)
```

Update the `api.updateMyProfile` call:
```ts
await api.updateMyProfile(
  { bio, photoUrl, instagram, specialties, groupMaxParticipants },
  cookie
)
```

Remove `name`, `city`, `isActive`, and `hourlyRate` from the API call — the coach self-edit endpoint (`PUT /coach/me`) only accepts `bio`, `photoUrl`, `instagram`, `specialties`, and now `groupMaxParticipants`. `name` and `city` are also not accepted by the backend coach self-edit route (only admin can change these). 

Wait — looking at the backend `PUT /coach/me`, it actually already only destructures `{ bio, photoUrl, instagram, specialties }`. The server action was calling with `name, city, hourlyRate, isActive` which were all being silently ignored. Clean this up:

Full updated `default` action:
```ts
export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()

    const bio = (formData.get('bio') as string)?.trim() || null
    const photoUrl = (formData.get('photoUrl') as string)?.trim() || null
    const instagram = (formData.get('instagram') as string)?.trim() || null
    const specialtiesRaw = (formData.get('specialties') as string)?.trim()
    const groupMaxParticipantsRaw = parseInt(formData.get('groupMaxParticipants') as string, 10)
    const groupMaxParticipants = isNaN(groupMaxParticipantsRaw)
      ? 8
      : Math.min(Math.max(1, groupMaxParticipantsRaw), 8)

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map(s => s.trim()).filter(Boolean)
      : []

    try {
      await api.updateMyProfile(
        { bio, photoUrl, instagram, specialties, groupMaxParticipants },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to update profile.' })
    }

    return { success: true }
  }
}
```

Also clean up the profile page's form fields for `name`, `city`, `isActive` — these are fine to keep in the form as read-only display, but since the backend doesn't accept them, don't submit them. Actually, it's cleaner to just leave the form fields submitting — the backend ignores unknown fields. The key change is just removing `hourlyRate` from the form display and server action, and adding `groupMaxParticipants`.

Actually, looking more carefully: the coach profile page currently shows name, city, instagram, bio, specialties, hourlyRate, isActive. The backend only accepts bio, photoUrl, instagram, specialties. So name, city, isActive are already being sent and ignored. Leave them as-is to avoid scope creep — just remove hourlyRate and add groupMaxParticipants.

Revised simplified server action (only the required changes):

```ts
export const actions: Actions = {
  default: async ({ request, cookies, locals }) => {
    if (!locals.user || locals.user.role !== 'coach') {
      redirect(302, '/login')
    }
    const cookie = cookies.get('session') ?? ''
    const formData = await request.formData()

    const bio = (formData.get('bio') as string)?.trim() || null
    const photoUrl = (formData.get('photoUrl') as string)?.trim() || null
    const instagram = (formData.get('instagram') as string)?.trim() || null
    const specialtiesRaw = (formData.get('specialties') as string)?.trim()
    const groupMaxParticipantsRaw = parseInt(formData.get('groupMaxParticipants') as string, 10)
    const groupMaxParticipants = isNaN(groupMaxParticipantsRaw)
      ? 8
      : Math.min(Math.max(1, groupMaxParticipantsRaw), 8)

    const specialties = specialtiesRaw
      ? specialtiesRaw.split(',').map(s => s.trim()).filter(Boolean)
      : []

    try {
      await api.updateMyProfile(
        { bio, photoUrl, instagram, specialties, groupMaxParticipants },
        cookie
      )
    } catch (err) {
      return fail(500, { error: err instanceof Error ? err.message : 'Failed to update profile.' })
    }

    return { success: true }
  }
}
```

- [ ] **Step 3: Update CoachCard to show privateRateNzd**

In `web/src/lib/components/CoachCard.svelte`, replace:
```ts
const rateDisplay = $derived(`$${(coach.hourlyRate / 100).toFixed(0)}/hr`)
```
With:
```ts
const rateDisplay = $derived(`$${(coach.privateRateNzd / 100).toFixed(0)}/hr`)
```

- [ ] **Step 4: Update coach detail page**

In `web/src/routes/coaches/[id]/+page.svelte`:

Replace:
```ts
const rateDisplay = $derived(`$${(coach.hourlyRate / 100).toFixed(0)}/hr`)
```
With:
```ts
const rateDisplay = $derived(`$${(coach.privateRateNzd / 100).toFixed(0)}/hr`)
```

Replace in the BookingForm:
```svelte
priceNzd={coach.hourlyRate}
```
With:
```svelte
priceNzd={coach.privateRateNzd}
```

- [ ] **Step 5: Final TypeScript check**

```bash
cd web && npx tsc --noEmit
```

Expected: no errors. All `hourlyRate` references removed, new fields used throughout.

- [ ] **Step 6: Run web tests**

```bash
cd web && npx vitest run
```

Expected: 11/11 tests pass (the geo.test.ts tests — no new web unit tests needed as this is pure UI wiring).

- [ ] **Step 7: Commit**

```bash
git add web/src/routes/coach/profile/+page.svelte web/src/routes/coach/profile/+page.server.ts \
        web/src/lib/components/CoachCard.svelte web/src/routes/coaches/[id]/+page.svelte
git commit -m "feat: remove hourlyRate from coach profile, add groupMaxParticipants, update customer display"
```
