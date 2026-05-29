# Coaching Hub API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Hono + PostgreSQL API that powers the Sleeper Scooters coaching platform — auth, coach discovery, availability, bookings, Shopify Draft Orders, webhooks, and admin/coach management.

**Architecture:** Hono TypeScript API on Node, Drizzle ORM against PostgreSQL. JWT auth in httpOnly cookies. Shopify Draft Orders for payments; webhook confirms bookings. Resend for email. node-cron cleans up expired pending bookings.

**Tech Stack:** Hono 4.x, @hono/node-server, Drizzle ORM 0.36.x, pg 8.x, jose 5.x, bcrypt 5.x, Resend 4.x, node-cron 3.x, Vitest 2.x

**Spec:** `docs/superpowers/specs/2026-05-29-sleeper-coaching-platform-design.md`

---

## File Map

```
api/
├── src/
│   ├── db/
│   │   ├── schema.ts          — Drizzle table definitions
│   │   └── index.ts           — pg Pool + drizzle() export
│   ├── lib/
│   │   ├── jwt.ts             — signToken / verifyToken helpers
│   │   └── slots.ts           — pure slot computation (tested)
│   ├── middleware/
│   │   └── auth.ts            — requireAuth, requireRole Hono middleware
│   ├── routes/
│   │   ├── auth.ts            — /api/auth/*
│   │   ├── coaches.ts         — GET /api/coaches, /api/coaches/:id
│   │   ├── availability.ts    — GET /api/coaches/:id/slots
│   │   ├── lessons.ts         — GET /api/lessons
│   │   ├── bookings.ts        — POST /api/bookings
│   │   ├── webhooks.ts        — POST /api/webhooks/shopify
│   │   ├── coach.ts           — /api/coach/* (coach-authed)
│   │   └── admin.ts           — /api/admin/* (admin-authed)
│   ├── services/
│   │   ├── shopify.ts         — createDraftOrder, verifyWebhookHmac
│   │   └── email.ts           — sendBookingConfirmation, sendCoachNotification, sendCancellation
│   ├── lib/
│   │   └── cleanup.ts         — node-cron: expire pending bookings
│   └── index.ts               — Hono app + route mounting + server start
├── tests/
│   ├── slots.test.ts
│   ├── shopify.test.ts
│   └── auth.test.ts
├── drizzle.config.ts
├── package.json
└── tsconfig.json
```

---

### Task 1: Scaffold API project

**Files:**
- Create: `api/package.json`
- Create: `api/tsconfig.json`
- Create: `api/drizzle.config.ts`
- Create: `api/.env.example`
- Create: `api/src/index.ts`

- [ ] **Step 1: Create `api/package.json`**

```json
{
  "name": "coaching-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest run",
    "migrate": "drizzle-kit push"
  },
  "dependencies": {
    "@hono/node-server": "^1.13.0",
    "bcrypt": "^5.1.1",
    "drizzle-orm": "^0.36.4",
    "hono": "^4.6.14",
    "jose": "^5.9.6",
    "node-cron": "^3.0.3",
    "pg": "^8.13.3",
    "resend": "^4.0.1",
    "dotenv": "^16.4.7"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/node": "^22.10.0",
    "@types/node-cron": "^3.0.11",
    "@types/pg": "^8.11.10",
    "drizzle-kit": "^0.28.1",
    "tsx": "^4.19.2",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create `api/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 3: Create `api/drizzle.config.ts`**

```typescript
import { defineConfig } from 'drizzle-kit'
import 'dotenv/config'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './src/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
})
```

- [ ] **Step 4: Create `api/.env.example`**

```
DATABASE_URL=postgresql://coaching:password@localhost:5432/coaching_hub
JWT_SECRET=change_me_64_char_hex
SHOPIFY_STORE_DOMAIN=sleeperschooters.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=shpat_xxx
SHOPIFY_WEBHOOK_SECRET=xxx
RESEND_API_KEY=re_xxx
RESEND_FROM=bookings@sleeperschooters.co.nz
BOOKING_RETURN_URL=https://coaching.sleeperschooters.co.nz/book/confirm
WEB_ORIGIN=http://localhost:5173
NODE_ENV=development
PORT=3001
```

- [ ] **Step 5: Create `api/src/index.ts`**

```typescript
import 'dotenv/config'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import authRoutes from './routes/auth.js'
import coachesRoutes from './routes/coaches.js'
import availabilityRoutes from './routes/availability.js'
import lessonsRoutes from './routes/lessons.js'
import bookingsRoutes from './routes/bookings.js'
import webhooksRoutes from './routes/webhooks.js'
import coachRoutes from './routes/coach.js'
import adminRoutes from './routes/admin.js'
import { startCleanupJob } from './lib/cleanup.js'

const app = new Hono()

app.use('*', cors({
  origin: process.env.WEB_ORIGIN!,
  credentials: true
}))

app.get('/api/health', (c) => c.json({ ok: true }))

app.route('/api/auth', authRoutes)
app.route('/api/coaches', coachesRoutes)
app.route('/api/coaches', availabilityRoutes)
app.route('/api/lessons', lessonsRoutes)
app.route('/api/bookings', bookingsRoutes)
app.route('/api/webhooks', webhooksRoutes)
app.route('/api/coach', coachRoutes)
app.route('/api/admin', adminRoutes)

startCleanupJob()

const port = Number(process.env.PORT ?? 3001)
serve({ fetch: app.fetch, port }, () => {
  console.log(`API running on port ${port}`)
})

export default app
```

- [ ] **Step 6: Install deps and verify build**

```bash
cd api && npm install
npm run build 2>&1 | head -20
```

Expected: TypeScript complains about missing modules (routes not created yet) — that is fine at this stage. No syntax errors in index.ts.

- [ ] **Step 7: Commit**

```bash
git -C /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub init
cd /Users/fabienbrocklesby/Code/personal/sleeper-scooters-coaching-hub
git add api/package.json api/tsconfig.json api/drizzle.config.ts api/.env.example api/src/index.ts
git commit -m "feat: scaffold API project"
```

---

### Task 2: Database schema and connection

**Files:**
- Create: `api/src/db/schema.ts`
- Create: `api/src/db/index.ts`

- [ ] **Step 1: Create `api/src/db/schema.ts`**

```typescript
import {
  pgTable, uuid, varchar, text, boolean,
  timestamp, smallint, integer, time, date
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 10 }).notNull(), // 'admin' | 'coach'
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
  hourlyRate: integer('hourly_rate').notNull(), // NZD cents
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const availabilitySlots = pgTable('availability_slots', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  dayOfWeek: smallint('day_of_week').notNull(), // 0=Sun, 6=Sat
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
  priceNzd: integer('price_nzd').notNull(), // NZD cents
  status: varchar('status', { length: 20 }).notNull().default('open'), // open|full|cancelled
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const bookings = pgTable('bookings', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id).notNull(),
  groupLessonId: uuid('group_lesson_id').references(() => groupLessons.id),
  bookingType: varchar('booking_type', { length: 10 }).notNull(), // 'private' | 'group'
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
  // pending_payment | confirmed | cancelled
  notes: text('notes'),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})
```

- [ ] **Step 2: Create `api/src/db/index.ts`**

```typescript
import 'dotenv/config'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema.js'

const pool = new Pool({ connectionString: process.env.DATABASE_URL! })
export const db = drizzle(pool, { schema })
```

- [ ] **Step 3: Run migration**

Make sure a local PostgreSQL database `coaching_hub` exists, then:

```bash
cd api
cp .env.example .env
# Edit .env: set DATABASE_URL to your local postgres
npm run migrate
```

Expected output: `All migrations applied` (or similar from drizzle-kit push).

- [ ] **Step 4: Commit**

```bash
git add api/src/db/
git commit -m "feat: add database schema and drizzle connection"
```

---

### Task 3: JWT helpers and auth routes

**Files:**
- Create: `api/src/lib/jwt.ts`
- Create: `api/tests/auth.test.ts`
- Create: `api/src/routes/auth.ts`

- [ ] **Step 1: Write failing tests for JWT helpers**

Create `api/tests/auth.test.ts`:

```typescript
import { describe, it, expect, beforeAll } from 'vitest'

// Set env before importing jwt module
process.env.JWT_SECRET = 'test_secret_at_least_32_chars_long_for_hs256'

const { signToken, verifyToken } = await import('../src/lib/jwt.js')

describe('JWT helpers', () => {
  it('signs and verifies a token', async () => {
    const token = await signToken({ sub: 'user-123', role: 'coach' })
    expect(typeof token).toBe('string')
    const payload = await verifyToken(token)
    expect(payload.sub).toBe('user-123')
    expect(payload.role).toBe('coach')
  })

  it('throws on invalid token', async () => {
    await expect(verifyToken('bad.token.here')).rejects.toThrow()
  })
})
```

- [ ] **Step 2: Run test to confirm failure**

```bash
cd api && npm test -- tests/auth.test.ts
```

Expected: `Cannot find module '../src/lib/jwt.js'`

- [ ] **Step 3: Create `api/src/lib/jwt.ts`**

```typescript
import { SignJWT, jwtVerify } from 'jose'

const getSecret = () => new TextEncoder().encode(process.env.JWT_SECRET!)

export async function signToken(payload: { sub: string; role: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15d')
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<{ sub: string; role: string }> {
  const { payload } = await jwtVerify(token, getSecret())
  return payload as { sub: string; role: string }
}
```

- [ ] **Step 4: Run test to confirm pass**

```bash
cd api && npm test -- tests/auth.test.ts
```

Expected: 2 tests pass.

- [ ] **Step 5: Create `api/src/routes/auth.ts`**

```typescript
import { Hono } from 'hono'
import { setCookie, deleteCookie, getCookie } from 'hono/cookie'
import bcrypt from 'bcrypt'
import { eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { signToken, verifyToken } from '../lib/jwt.js'

const router = new Hono()

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'Lax' as const,
  path: '/',
  maxAge: 60 * 60 * 24 * 15,
  secure: process.env.NODE_ENV === 'production'
}

router.post('/login', async (c) => {
  const { email, password } = await c.req.json<{ email: string; password: string }>()

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1)
  const user = result[0]
  if (!user) return c.json({ error: 'Invalid credentials' }, 401)

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return c.json({ error: 'Invalid credentials' }, 401)

  const token = await signToken({ sub: user.id, role: user.role })
  setCookie(c, 'session', token, COOKIE_OPTS)
  return c.json({ role: user.role })
})

router.post('/logout', (c) => {
  deleteCookie(c, 'session', { path: '/' })
  return c.json({ ok: true })
})

router.get('/me', async (c) => {
  const token = getCookie(c, 'session')
  if (!token) return c.json({ error: 'Unauthenticated' }, 401)

  try {
    const payload = await verifyToken(token)
    const result = await db.select({
      id: users.id,
      email: users.email,
      role: users.role
    }).from(users).where(eq(users.id, payload.sub)).limit(1)

    const user = result[0]
    if (!user) return c.json({ error: 'User not found' }, 401)
    return c.json(user)
  } catch {
    return c.json({ error: 'Invalid session' }, 401)
  }
})

export default router
```

- [ ] **Step 6: Verify API starts**

```bash
cd api && npm run dev
```

Expected: `API running on port 3001`. Test: `curl http://localhost:3001/api/health` → `{"ok":true}`

- [ ] **Step 7: Commit**

```bash
git add api/src/lib/jwt.ts api/src/routes/auth.ts api/tests/auth.test.ts
git commit -m "feat: JWT helpers and auth routes"
```

---

### Task 4: Auth middleware

**Files:**
- Create: `api/src/middleware/auth.ts`

- [ ] **Step 1: Create `api/src/middleware/auth.ts`**

```typescript
import type { Context, Next } from 'hono'
import { getCookie } from 'hono/cookie'
import { verifyToken } from '../lib/jwt.js'

export async function requireAuth(c: Context, next: Next) {
  const token = getCookie(c, 'session')
  if (!token) return c.json({ error: 'Unauthenticated' }, 401)

  try {
    const payload = await verifyToken(token)
    c.set('userId', payload.sub)
    c.set('userRole', payload.role)
    await next()
  } catch {
    return c.json({ error: 'Invalid session' }, 401)
  }
}

export function requireRole(role: 'admin' | 'coach') {
  return async (c: Context, next: Next) => {
    const userRole = c.get('userRole')
    if (userRole !== role) return c.json({ error: 'Forbidden' }, 403)
    await next()
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add api/src/middleware/auth.ts
git commit -m "feat: auth middleware"
```

---

### Task 5: Slot computation logic (TDD)

**Files:**
- Create: `api/src/lib/slots.ts`
- Create: `api/tests/slots.test.ts`

- [ ] **Step 1: Write failing tests**

Create `api/tests/slots.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { computeAvailableSlots } from '../src/lib/slots.js'

describe('computeAvailableSlots', () => {
  it('returns slots within an availability window', () => {
    const availability = [{ dayOfWeek: 1, startTime: '15:00', endTime: '17:00' }]
    const from = new Date('2026-06-01') // Monday
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, [], from, to)

    expect(result).toHaveLength(1)
    expect(result[0].date).toBe('2026-06-01')
    expect(result[0].slots).toEqual([
      { start: '15:00', end: '16:00' },
      { start: '16:00', end: '17:00' }
    ])
  })

  it('excludes confirmed bookings', () => {
    const availability = [{ dayOfWeek: 1, startTime: '15:00', endTime: '17:00' }]
    const bookings = [{ lessonDate: '2026-06-01', startTime: '15:00:00' }]
    const from = new Date('2026-06-01')
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, bookings, from, to)

    expect(result[0].slots).toEqual([{ start: '16:00', end: '17:00' }])
  })

  it('returns no results for days with no availability', () => {
    const availability = [{ dayOfWeek: 2, startTime: '10:00', endTime: '12:00' }]
    const from = new Date('2026-06-01') // Monday
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, [], from, to)
    expect(result).toHaveLength(0)
  })

  it('spans multiple days correctly', () => {
    const availability = [
      { dayOfWeek: 1, startTime: '09:00', endTime: '10:00' }, // Monday
      { dayOfWeek: 3, startTime: '14:00', endTime: '16:00' }  // Wednesday
    ]
    const from = new Date('2026-06-01') // Mon
    const to = new Date('2026-06-03')   // Wed

    const result = computeAvailableSlots(availability, [], from, to)
    expect(result).toHaveLength(2)
    expect(result[0].date).toBe('2026-06-01')
    expect(result[1].date).toBe('2026-06-03')
    expect(result[1].slots).toHaveLength(2)
  })

  it('omits dates with all slots taken', () => {
    const availability = [{ dayOfWeek: 1, startTime: '09:00', endTime: '10:00' }]
    const bookings = [{ lessonDate: '2026-06-01', startTime: '09:00:00' }]
    const from = new Date('2026-06-01')
    const to = new Date('2026-06-01')

    const result = computeAvailableSlots(availability, bookings, from, to)
    expect(result).toHaveLength(0)
  })
})
```

- [ ] **Step 2: Confirm failure**

```bash
cd api && npm test -- tests/slots.test.ts
```

Expected: module not found error.

- [ ] **Step 3: Create `api/src/lib/slots.ts`**

```typescript
export interface AvailabilityWindow {
  dayOfWeek: number
  startTime: string // 'HH:MM'
  endTime: string   // 'HH:MM'
}

export interface ConfirmedBooking {
  lessonDate: string // 'YYYY-MM-DD'
  startTime: string  // 'HH:MM:SS' (pg time format)
}

export interface SlotDay {
  date: string
  slots: { start: string; end: string }[]
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}

export function computeAvailableSlots(
  availability: AvailabilityWindow[],
  confirmedBookings: ConfirmedBooking[],
  from: Date,
  to: Date
): SlotDay[] {
  const results: SlotDay[] = []
  const cursor = new Date(from)
  cursor.setHours(0, 0, 0, 0)

  const end = new Date(to)
  end.setHours(23, 59, 59, 999)

  while (cursor <= end) {
    const dayOfWeek = cursor.getDay()
    const dateStr = cursor.toISOString().split('T')[0]

    const windows = availability.filter(a => a.dayOfWeek === dayOfWeek)
    const slots: { start: string; end: string }[] = []

    for (const window of windows) {
      let pos = timeToMinutes(window.startTime)
      const windowEnd = timeToMinutes(window.endTime)

      while (pos + 60 <= windowEnd) {
        const start = minutesToTime(pos)
        const end_ = minutesToTime(pos + 60)

        const taken = confirmedBookings.some(
          b => b.lessonDate === dateStr && b.startTime.startsWith(start)
        )

        if (!taken) slots.push({ start, end: end_ })
        pos += 60
      }
    }

    if (slots.length > 0) results.push({ date: dateStr, slots })
    cursor.setDate(cursor.getDate() + 1)
  }

  return results
}
```

- [ ] **Step 4: Run tests to confirm all pass**

```bash
cd api && npm test -- tests/slots.test.ts
```

Expected: 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add api/src/lib/slots.ts api/tests/slots.test.ts
git commit -m "feat: slot computation logic with tests"
```

---

### Task 6: Public coach and lesson routes

**Files:**
- Create: `api/src/routes/coaches.ts`
- Create: `api/src/routes/availability.ts`
- Create: `api/src/routes/lessons.ts`

- [ ] **Step 1: Create `api/src/routes/coaches.ts`**

```typescript
import { Hono } from 'hono'
import { eq, and } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, groupLessons } from '../db/schema.js'

const router = new Hono()

router.get('/', async (c) => {
  const city = c.req.query('city')

  const conditions = [eq(coaches.isActive, true)]
  if (city) conditions.push(eq(coaches.city, city))

  const rows = await db
    .select()
    .from(coaches)
    .where(and(...conditions))
    .orderBy(coaches.name)

  return c.json(rows)
})

router.get('/:id', async (c) => {
  const id = c.req.param('id')

  const coachRows = await db
    .select()
    .from(coaches)
    .where(and(eq(coaches.id, id), eq(coaches.isActive, true)))
    .limit(1)

  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)

  const upcomingLessons = await db
    .select()
    .from(groupLessons)
    .where(
      and(
        eq(groupLessons.coachId, id),
        eq(groupLessons.status, 'open')
      )
    )
    .orderBy(groupLessons.startsAt)

  return c.json({ ...coachRows[0], groupLessons: upcomingLessons })
})

export default router
```

- [ ] **Step 2: Create `api/src/routes/availability.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { availabilitySlots, bookings } from '../db/schema.js'
import { computeAvailableSlots } from '../lib/slots.js'

const router = new Hono()

router.get('/:id/slots', async (c) => {
  const coachId = c.req.param('id')
  const fromStr = c.req.query('from')
  const toStr = c.req.query('to')

  if (!fromStr || !toStr) {
    return c.json({ error: 'from and to query params required (YYYY-MM-DD)' }, 400)
  }

  const from = new Date(fromStr)
  const to = new Date(toStr)

  if (isNaN(from.getTime()) || isNaN(to.getTime())) {
    return c.json({ error: 'Invalid date format' }, 400)
  }

  const availability = await db
    .select()
    .from(availabilitySlots)
    .where(eq(availabilitySlots.coachId, coachId))

  const takenBookings = await db
    .select({
      lessonDate: bookings.lessonDate,
      startTime: bookings.startTime
    })
    .from(bookings)
    .where(
      and(
        eq(bookings.coachId, coachId),
        eq(bookings.bookingType, 'private')
      )
    )

  const slots = computeAvailableSlots(
    availability.map(a => ({
      dayOfWeek: a.dayOfWeek,
      startTime: a.startTime,
      endTime: a.endTime
    })),
    takenBookings
      .filter(b => b.lessonDate !== null && b.startTime !== null)
      .map(b => ({
        lessonDate: b.lessonDate!,
        startTime: b.startTime!
      })),
    from,
    to
  )

  return c.json(slots)
})

export default router
```

- [ ] **Step 3: Create `api/src/routes/lessons.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq, gte, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { groupLessons, coaches, bookings } from '../db/schema.js'

const router = new Hono()

router.get('/', async (c) => {
  const city = c.req.query('city')

  const conditions = [
    eq(groupLessons.status, 'open'),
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

  // Attach participant counts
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
```

- [ ] **Step 4: Commit**

```bash
git add api/src/routes/coaches.ts api/src/routes/availability.ts api/src/routes/lessons.ts
git commit -m "feat: public coach, availability, and lesson routes"
```

---

### Task 7: Shopify service and booking creation

**Files:**
- Create: `api/src/services/shopify.ts`
- Create: `api/tests/shopify.test.ts`
- Create: `api/src/routes/bookings.ts`

- [ ] **Step 1: Write failing test for HMAC verification**

Create `api/tests/shopify.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { createHmac } from 'crypto'

process.env.SHOPIFY_WEBHOOK_SECRET = 'test_webhook_secret'

const { verifyWebhookHmac } = await import('../src/services/shopify.js')

describe('verifyWebhookHmac', () => {
  it('returns true for valid HMAC', () => {
    const body = JSON.stringify({ id: 123, test: true })
    const hmac = createHmac('sha256', 'test_webhook_secret')
      .update(body, 'utf8')
      .digest('base64')

    expect(verifyWebhookHmac(body, hmac)).toBe(true)
  })

  it('returns false for tampered body', () => {
    const body = JSON.stringify({ id: 123 })
    const hmac = createHmac('sha256', 'test_webhook_secret')
      .update(JSON.stringify({ id: 456 }), 'utf8')
      .digest('base64')

    expect(verifyWebhookHmac(body, hmac)).toBe(false)
  })
})
```

- [ ] **Step 2: Run to confirm failure**

```bash
cd api && npm test -- tests/shopify.test.ts
```

- [ ] **Step 3: Create `api/src/services/shopify.ts`**

```typescript
import { createHmac } from 'crypto'

export function verifyWebhookHmac(body: string, hmacHeader: string): boolean {
  const computed = createHmac('sha256', process.env.SHOPIFY_WEBHOOK_SECRET!)
    .update(body, 'utf8')
    .digest('base64')
  return computed === hmacHeader
}

interface DraftOrderParams {
  coachName: string
  priceNzd: number // cents
  bookingId: string
  when: string     // human readable, e.g. "Saturday 6 June, 3:00pm – 4:00pm"
  childInfo: string // "Alex (age 10)"
  location?: string
}

export async function createDraftOrder(
  params: DraftOrderParams
): Promise<{ draftOrderId: string; invoiceUrl: string }> {
  const price = (params.priceNzd / 100).toFixed(2)

  const properties = [
    { name: '_booking_id', value: params.bookingId },
    { name: 'When', value: params.when },
    { name: 'Child', value: params.childInfo }
  ]
  if (params.location) properties.push({ name: 'Location', value: params.location })

  const response = await fetch(
    `https://${process.env.SHOPIFY_STORE_DOMAIN}/admin/api/2024-01/draft_orders.json`,
    {
      method: 'POST',
      headers: {
        'X-Shopify-Access-Token': process.env.SHOPIFY_ADMIN_API_TOKEN!,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        draft_order: {
          line_items: [{
            title: `Scooter Coaching with ${params.coachName}`,
            price,
            quantity: 1,
            properties
          }],
          note: 'Sleeper Coaching Hub',
          use_customer_default_address: false
        }
      })
    }
  )

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Shopify Draft Order error ${response.status}: ${text}`)
  }

  const data = await response.json() as {
    draft_order: { id: number; invoice_url: string }
  }

  return {
    draftOrderId: String(data.draft_order.id),
    invoiceUrl: data.draft_order.invoice_url
  }
}
```

- [ ] **Step 4: Confirm tests pass**

```bash
cd api && npm test -- tests/shopify.test.ts
```

Expected: 2 tests pass.

- [ ] **Step 5: Create `api/src/routes/bookings.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings, coaches, groupLessons } from '../db/schema.js'
import { createDraftOrder } from '../services/shopify.js'

const router = new Hono()

router.post('/', async (c) => {
  const body = await c.req.json<{
    coachId: string
    bookingType: 'private' | 'group'
    parentName: string
    parentEmail: string
    childName: string
    childAge?: number
    lessonDate?: string
    startTime?: string
    groupLessonId?: string
    notes?: string
  }>()

  // Validate coach exists
  const coachRows = await db
    .select()
    .from(coaches)
    .where(and(eq(coaches.id, body.coachId), eq(coaches.isActive, true)))
    .limit(1)
  if (!coachRows[0]) return c.json({ error: 'Coach not found' }, 404)
  const coach = coachRows[0]

  let priceNzd = coach.hourlyRate
  let whenDescription = ''
  let locationName = ''
  let groupLesson = null

  if (body.bookingType === 'private') {
    if (!body.lessonDate || !body.startTime) {
      return c.json({ error: 'lessonDate and startTime required for private bookings' }, 400)
    }
    const [h, m] = body.startTime.split(':').map(Number)
    const endH = h + 1
    const endTime = `${String(endH).padStart(2, '0')}:${String(m).padStart(2, '0')}`

    const d = new Date(body.lessonDate)
    const dayName = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    whenDescription = `${dayName}, ${body.startTime} – ${endTime}`
    locationName = coach.city
  } else {
    if (!body.groupLessonId) {
      return c.json({ error: 'groupLessonId required for group bookings' }, 400)
    }
    const lessonRows = await db
      .select()
      .from(groupLessons)
      .where(and(eq(groupLessons.id, body.groupLessonId), eq(groupLessons.status, 'open')))
      .limit(1)

    if (!lessonRows[0]) return c.json({ error: 'Group lesson not found or full' }, 404)
    groupLesson = lessonRows[0]
    priceNzd = groupLesson.priceNzd

    const d = new Date(groupLesson.startsAt)
    const dayName = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long' })
    const timeStr = d.toLocaleTimeString('en-NZ', { hour: '2-digit', minute: '2-digit' })
    whenDescription = `${dayName} at ${timeStr}`
    locationName = groupLesson.locationName
  }

  const childInfo = body.childAge
    ? `${body.childName} (age ${body.childAge})`
    : body.childName

  // Create booking as pending
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000)

  const inserted = await db.insert(bookings).values({
    coachId: body.coachId,
    groupLessonId: body.groupLessonId ?? null,
    bookingType: body.bookingType,
    parentName: body.parentName,
    parentEmail: body.parentEmail,
    childName: body.childName,
    childAge: body.childAge ?? null,
    lessonDate: body.lessonDate ?? null,
    startTime: body.startTime ?? null,
    endTime: body.bookingType === 'private' && body.startTime
      ? `${String(Number(body.startTime.split(':')[0]) + 1).padStart(2, '0')}:${body.startTime.split(':')[1]}`
      : null,
    status: 'pending_payment',
    notes: body.notes ?? null,
    expiresAt
  }).returning({ id: bookings.id })

  const bookingId = inserted[0].id

  const { invoiceUrl, draftOrderId } = await createDraftOrder({
    coachName: coach.name,
    priceNzd,
    bookingId,
    when: whenDescription,
    childInfo,
    location: locationName
  })

  // Store draft order ID
  await db
    .update(bookings)
    .set({ shopifyDraftOrderId: draftOrderId })
    .where(eq(bookings.id, bookingId))

  return c.json({ booking_id: bookingId, checkout_url: invoiceUrl })
})

export default router
```

- [ ] **Step 6: Commit**

```bash
git add api/src/services/shopify.ts api/tests/shopify.test.ts api/src/routes/bookings.ts
git commit -m "feat: Shopify Draft Order service and booking creation route"
```

---

### Task 8: Email service and Shopify webhook

**Files:**
- Create: `api/src/services/email.ts`
- Create: `api/src/routes/webhooks.ts`

- [ ] **Step 1: Create `api/src/services/email.ts`**

```typescript
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY!)
const FROM = process.env.RESEND_FROM!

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
    subject: 'Your Sleeper Coaching lesson is confirmed',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#FF4D00">You're booked in 🤙</h2>
        <p>Hey ${params.parentName},</p>
        <p>${params.childName}'s lesson with <strong>${params.coachName}</strong> is confirmed.</p>
        <table style="margin:16px 0;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">Where</td><td><strong>${params.location}</strong></td></tr>
        </table>
        <p>Wear comfortable clothes and bring water. See you out there.</p>
        <p style="color:#888;font-size:13px">— Sleeper Scooters</p>
      </div>
    `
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
  await resend.emails.send({
    from: FROM,
    to: params.coachEmail,
    subject: `New booking — ${params.childName}, ${params.when}`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#FF4D00">New lesson booked</h2>
        <p>Hey ${params.coachName}, you have a new booking.</p>
        <table style="margin:16px 0;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;color:#888">Student</td><td><strong>${params.childName}${ageStr}</strong></td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">Parent</td><td>${params.parentName} — ${params.parentEmail}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;color:#888">When</td><td><strong>${params.when}</strong></td></tr>
          ${params.notes ? `<tr><td style="padding:4px 12px 4px 0;color:#888">Notes</td><td>${params.notes}</td></tr>` : ''}
        </table>
      </div>
    `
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
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <p>Hi ${params.parentName},</p>
        <p>Unfortunately the lesson for ${params.childName} with ${params.coachName} on ${params.when} has been cancelled.</p>
        <p>If you paid, a refund will be processed via Shopify. For questions, reply to this email.</p>
        <p style="color:#888;font-size:13px">— Sleeper Scooters</p>
      </div>
    `
  })
}
```

- [ ] **Step 2: Create `api/src/routes/webhooks.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq, lt, sql } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings, coaches, groupLessons, users } from '../db/schema.js'
import { verifyWebhookHmac } from '../services/shopify.js'
import { sendBookingConfirmation, sendCoachNewBooking } from '../services/email.js'

const router = new Hono()

router.post('/shopify', async (c) => {
  const hmac = c.req.header('X-Shopify-Hmac-Sha256')
  if (!hmac) return c.json({ error: 'Missing HMAC' }, 401)

  const rawBody = await c.req.text()

  if (!verifyWebhookHmac(rawBody, hmac)) {
    return c.json({ error: 'Invalid HMAC' }, 401)
  }

  const order = JSON.parse(rawBody) as {
    id: number
    order_number: number
    line_items: Array<{
      properties: Array<{ name: string; value: string }>
    }>
  }

  const bookingIdProp = order.line_items[0]?.properties.find(
    p => p.name === '_booking_id'
  )
  if (!bookingIdProp) return c.json({ ok: true }) // not our order, ignore

  const bookingId = bookingIdProp.value

  const bookingRows = await db
    .select()
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1)

  const booking = bookingRows[0]
  if (!booking || booking.status !== 'pending_payment') {
    return c.json({ ok: true }) // already processed or not found
  }

  // Confirm the booking
  await db
    .update(bookings)
    .set({
      status: 'confirmed',
      shopifyOrderId: String(order.id),
      shopifyOrderNumber: String(order.order_number),
      expiresAt: null
    })
    .where(eq(bookings.id, bookingId))

  // Load coach + email
  const coachRows = await db
    .select({ coach: coaches, userEmail: users.email })
    .from(coaches)
    .innerJoin(users, eq(coaches.userId, users.id))
    .where(eq(coaches.id, booking.coachId))
    .limit(1)

  const coachRow = coachRows[0]
  if (!coachRow) return c.json({ ok: true })

  // Build when/location strings for emails
  let when = ''
  let location = coachRow.coach.city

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

      // Check if lesson is now full
      const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookings)
        .where(and(eq(bookings.groupLessonId, lesson.id), eq(bookings.status, 'confirmed')))
      if ((countResult[0]?.count ?? 0) >= lesson.maxParticipants) {
        await db.update(groupLessons).set({ status: 'full' }).where(eq(groupLessons.id, lesson.id))
      }
    }
  }

  // Send emails
  await Promise.all([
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
    })
  ])

  return c.json({ ok: true })
})

export default router
```

- [ ] **Step 3: Commit**

```bash
git add api/src/services/email.ts api/src/routes/webhooks.ts
git commit -m "feat: email service and Shopify webhook handler"
```

---

### Task 9: Coach dashboard routes

**Files:**
- Create: `api/src/routes/coach.ts`

- [ ] **Step 1: Create `api/src/routes/coach.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq, gte, desc } from 'drizzle-orm'
import { db } from '../db/index.js'
import { coaches, availabilitySlots, bookings, groupLessons, users } from '../db/schema.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { sendCancellationEmail } from '../services/email.js'

const router = new Hono()
router.use('*', requireAuth, requireRole('coach'))

// Helper: get coach row for the authenticated user
async function getCoachForUser(userId: string) {
  const rows = await db
    .select()
    .from(coaches)
    .where(eq(coaches.userId, userId))
    .limit(1)
  return rows[0] ?? null
}

router.get('/me', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)
  return c.json(coach)
})

router.put('/me', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const { bio, photoUrl, instagram, specialties } = await c.req.json<{
    bio?: string
    photoUrl?: string
    instagram?: string
    specialties?: string[]
  }>()

  await db.update(coaches)
    .set({ bio, photoUrl, instagram, specialties: specialties ?? coach.specialties })
    .where(eq(coaches.id, coach.id))

  return c.json({ ok: true })
})

router.get('/bookings', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const status = c.req.query('status')
  const conditions = [eq(bookings.coachId, coach.id)]
  if (status) conditions.push(eq(bookings.status, status))

  const rows = await db
    .select()
    .from(bookings)
    .where(and(...conditions))
    .orderBy(desc(bookings.lessonDate), desc(bookings.startTime))

  return c.json(rows)
})

router.get('/availability', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const slots = await db
    .select()
    .from(availabilitySlots)
    .where(eq(availabilitySlots.coachId, coach.id))
    .orderBy(availabilitySlots.dayOfWeek, availabilitySlots.startTime)

  return c.json(slots)
})

router.put('/availability', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const { slots } = await c.req.json<{
    slots: Array<{ dayOfWeek: number; startTime: string; endTime: string }>
  }>()

  // Replace all slots for this coach
  await db.delete(availabilitySlots).where(eq(availabilitySlots.coachId, coach.id))

  if (slots.length > 0) {
    await db.insert(availabilitySlots).values(
      slots.map(s => ({ coachId: coach.id, ...s }))
    )
  }

  return c.json({ ok: true })
})

router.get('/lessons', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const rows = await db
    .select()
    .from(groupLessons)
    .where(eq(groupLessons.coachId, coach.id))
    .orderBy(desc(groupLessons.startsAt))

  return c.json(rows)
})

router.post('/lessons', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const body = await c.req.json<{
    title: string
    description?: string
    locationName: string
    city: string
    startsAt: string
    durationMinutes?: number
    maxParticipants: number
    priceNzd: number
  }>()

  const inserted = await db.insert(groupLessons).values({
    coachId: coach.id,
    title: body.title,
    description: body.description ?? null,
    locationName: body.locationName,
    city: body.city,
    startsAt: new Date(body.startsAt),
    durationMinutes: body.durationMinutes ?? 60,
    maxParticipants: body.maxParticipants,
    priceNzd: body.priceNzd
  }).returning()

  return c.json(inserted[0], 201)
})

router.put('/lessons/:id', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const lessonId = c.req.param('id')
  const rows = await db
    .select()
    .from(groupLessons)
    .where(and(eq(groupLessons.id, lessonId), eq(groupLessons.coachId, coach.id)))
    .limit(1)
  if (!rows[0]) return c.json({ error: 'Lesson not found' }, 404)

  const body = await c.req.json<Partial<{
    title: string; description: string; locationName: string
    city: string; startsAt: string; maxParticipants: number; priceNzd: number
  }>>()

  await db.update(groupLessons).set({
    ...body,
    startsAt: body.startsAt ? new Date(body.startsAt) : undefined
  }).where(eq(groupLessons.id, lessonId))

  return c.json({ ok: true })
})

router.delete('/lessons/:id', async (c) => {
  const userId = c.get('userId')
  const coach = await getCoachForUser(userId)
  if (!coach) return c.json({ error: 'Coach profile not found' }, 404)

  const lessonId = c.req.param('id')
  const lessonRows = await db
    .select()
    .from(groupLessons)
    .where(and(eq(groupLessons.id, lessonId), eq(groupLessons.coachId, coach.id)))
    .limit(1)
  if (!lessonRows[0]) return c.json({ error: 'Lesson not found' }, 404)

  await db.update(groupLessons).set({ status: 'cancelled' }).where(eq(groupLessons.id, lessonId))

  // Notify confirmed participants
  const confirmedBookings = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.groupLessonId, lessonId), eq(bookings.status, 'confirmed')))

  const lesson = lessonRows[0]
  const d = new Date(lesson.startsAt)
  const when = d.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

  await Promise.allSettled(
    confirmedBookings.map(b =>
      sendCancellationEmail({
        parentEmail: b.parentEmail,
        parentName: b.parentName,
        childName: b.childName,
        when,
        coachName: coach.name
      })
    )
  )

  return c.json({ ok: true })
})

export default router
```

- [ ] **Step 2: Commit**

```bash
git add api/src/routes/coach.ts
git commit -m "feat: coach dashboard routes"
```

---

### Task 10: Admin routes

**Files:**
- Create: `api/src/routes/admin.ts`

- [ ] **Step 1: Create `api/src/routes/admin.ts`**

```typescript
import { Hono } from 'hono'
import { and, eq, gte, lte, desc } from 'drizzle-orm'
import bcrypt from 'bcrypt'
import { db } from '../db/index.js'
import { coaches, users, bookings, groupLessons } from '../db/schema.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = new Hono()
router.use('*', requireAuth, requireRole('admin'))

router.get('/coaches', async (c) => {
  const rows = await db.select().from(coaches).orderBy(coaches.name)
  return c.json(rows)
})

router.post('/coaches', async (c) => {
  const body = await c.req.json<{
    name: string
    bio?: string
    photoUrl?: string
    city: string
    instagram?: string
    specialties?: string[]
    hourlyRate: number
    email: string
    password: string
  }>()

  const passwordHash = await bcrypt.hash(body.password, 12)

  const [user] = await db.insert(users).values({
    email: body.email,
    passwordHash,
    role: 'coach'
  }).returning()

  const [coach] = await db.insert(coaches).values({
    userId: user.id,
    name: body.name,
    bio: body.bio ?? null,
    photoUrl: body.photoUrl ?? null,
    city: body.city,
    instagram: body.instagram ?? null,
    specialties: body.specialties ?? [],
    hourlyRate: body.hourlyRate
  }).returning()

  return c.json(coach, 201)
})

router.put('/coaches/:id', async (c) => {
  const id = c.req.param('id')
  const body = await c.req.json<Partial<{
    name: string; bio: string; photoUrl: string; city: string
    instagram: string; specialties: string[]; hourlyRate: number; isActive: boolean
  }>>()

  await db.update(coaches).set(body).where(eq(coaches.id, id))
  return c.json({ ok: true })
})

router.get('/bookings', async (c) => {
  const { status, coachId, from, to, type } = c.req.query() as Record<string, string | undefined>

  const conditions = []
  if (status) conditions.push(eq(bookings.status, status))
  if (coachId) conditions.push(eq(bookings.coachId, coachId))
  if (from) conditions.push(gte(bookings.createdAt, new Date(from)))
  if (to) conditions.push(lte(bookings.createdAt, new Date(to)))
  if (type) conditions.push(eq(bookings.bookingType, type))

  const rows = await db
    .select({
      booking: bookings,
      coachName: coaches.name
    })
    .from(bookings)
    .innerJoin(coaches, eq(bookings.coachId, coaches.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(bookings.createdAt))

  return c.json(rows.map(r => ({ ...r.booking, coachName: r.coachName })))
})

router.get('/lessons', async (c) => {
  const rows = await db
    .select({
      lesson: groupLessons,
      coachName: coaches.name
    })
    .from(groupLessons)
    .innerJoin(coaches, eq(groupLessons.coachId, coaches.id))
    .orderBy(desc(groupLessons.startsAt))

  return c.json(rows.map(r => ({ ...r.lesson, coachName: r.coachName })))
})

export default router
```

- [ ] **Step 2: Commit**

```bash
git add api/src/routes/admin.ts
git commit -m "feat: admin routes"
```

---

### Task 11: Cron cleanup and full API verification

**Files:**
- Create: `api/src/lib/cleanup.ts`

- [ ] **Step 1: Create `api/src/lib/cleanup.ts`**

```typescript
import cron from 'node-cron'
import { and, eq, lt } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings } from '../db/schema.js'

export function startCleanupJob() {
  // Every 5 minutes: delete expired pending_payment bookings
  cron.schedule('*/5 * * * *', async () => {
    try {
      const result = await db
        .delete(bookings)
        .where(
          and(
            eq(bookings.status, 'pending_payment'),
            lt(bookings.expiresAt, new Date())
          )
        )
        .returning({ id: bookings.id })

      if (result.length > 0) {
        console.log(`Cleaned up ${result.length} expired pending booking(s)`)
      }
    } catch (err) {
      console.error('Cleanup job error:', err)
    }
  })
}
```

- [ ] **Step 2: Run full test suite**

```bash
cd api && npm test
```

Expected: All tests in `tests/` pass (slots: 5, auth: 2, shopify: 2).

- [ ] **Step 3: Build the API**

```bash
cd api && npm run build
```

Expected: `dist/` created with no TypeScript errors.

- [ ] **Step 4: Smoke test the running API**

```bash
cd api && npm run dev &
sleep 2
curl -s http://localhost:3001/api/health
curl -s http://localhost:3001/api/coaches
curl -s http://localhost:3001/api/lessons
```

Expected:
- `/api/health` → `{"ok":true}`
- `/api/coaches` → `[]` (empty, no coaches yet)
- `/api/lessons` → `[]`

- [ ] **Step 5: Seed an admin user for testing**

```bash
cd api && node -e "
import('dotenv/config')
  .then(() => import('./dist/db/index.js'))
  .then(async ({ db }) => {
    const { users } = await import('./dist/db/schema.js')
    const bcrypt = await import('bcrypt')
    const hash = await bcrypt.default.hash('admin123', 12)
    await db.insert(users).values({ email: 'admin@sleeper.co.nz', passwordHash: hash, role: 'admin' })
    console.log('Admin seeded')
    process.exit(0)
  })
"
```

- [ ] **Step 6: Test login**

```bash
curl -s -c cookies.txt -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@sleeper.co.nz","password":"admin123"}'
```

Expected: `{"role":"admin"}`

```bash
curl -s -b cookies.txt http://localhost:3001/api/auth/me
```

Expected: `{"id":"...","email":"admin@sleeper.co.nz","role":"admin"}`

- [ ] **Step 7: Commit**

```bash
git add api/src/lib/cleanup.ts
git commit -m "feat: cron cleanup job for expired pending bookings"
```

---

**API plan complete.** All routes are implemented and tested. Proceed to the web plan: `docs/superpowers/plans/2026-05-29-coaching-web.md`
