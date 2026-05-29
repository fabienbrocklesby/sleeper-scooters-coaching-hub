# Sleeper Scooters Coaching Hub — Design Spec

**Date:** 2026-05-29  
**Author:** Design session with Fabien  
**Status:** Approved for implementation

---

## 1. Overview

A platform for Sleeper Scooters where parents can find a scooter coach for their kid and book a lesson. Coaches are sponsored Sleeper riders who earn money from lessons; Sleeper takes a cut. The platform handles both private lessons (parent picks a coach, picks a time slot) and group lessons (coach creates an event, parents sign up).

Payments flow through the existing Sleeper Scooters Shopify store via Draft Orders — no separate payment infrastructure.

**Three surfaces:**
1. **Public site** — map-based coach discovery + booking
2. **Admin dashboard** — manage coaches, view all bookings, set rates
3. **Coach dashboard** — view own bookings, set availability, create group lessons

---

## 2. Architecture

### 2.1 System Diagram

```
Parent's browser
      │
      ▼
SvelteKit (web)  :3000
      │  API calls
      ▼
Hono API        :3001
      │
      ├── PostgreSQL
      ├── Resend (email)
      └── Shopify Admin API (Draft Orders)

Nginx (reverse proxy, SSL)
  coaching.sleeperschooters.co.nz        → :3000
  coaching.sleeperschooters.co.nz/api/*  → :3001
```

### 2.2 Stack

| Concern | Choice | Reason |
|---|---|---|
| Frontend | SvelteKit (Svelte 5) | Lightweight SSR, zero runtime, feels native |
| API | Hono + TypeScript | ~15KB, fast, TypeScript-first, future mobile-ready |
| ORM | Drizzle | Type-safe, generates readable SQL, no magic |
| Auth | Custom JWT via `jose`, httpOnly cookies | Simple, no deps, works for 2 roles |
| Map | Custom SVG (NZ regions) | Zero deps, fully CSS-controllable, no tile server |
| Payments | Shopify Draft Orders API | No payment infra, uses existing store |
| Email | Resend | Clean API, great deliverability |
| Database | PostgreSQL 16 | Rock solid |
| CSS | CSS custom properties + Svelte scoped styles | Full control, zero runtime, lean bundle |
| Process mgmt | PM2 | Simple, proven |
| Reverse proxy | Nginx + Let's Encrypt | Standard VPS setup |
| Hosting | Hetzner VPS (Ubuntu 22.04) | Cheap, reliable, full control |

### 2.3 Repository Structure

```
sleeper-scooters-coaching-hub/
├── api/
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.ts          # Drizzle table definitions
│   │   │   ├── index.ts           # pg connection + db export
│   │   │   └── migrations/        # Drizzle-generated SQL
│   │   ├── middleware/
│   │   │   └── auth.ts            # JWT validation, role guards
│   │   ├── routes/
│   │   │   ├── auth.ts            # POST /api/auth/*
│   │   │   ├── coaches.ts         # GET /api/coaches (public)
│   │   │   ├── availability.ts    # GET /api/coaches/:id/slots
│   │   │   ├── bookings.ts        # POST /api/bookings
│   │   │   ├── lessons.ts         # GET /api/lessons (public)
│   │   │   ├── coach.ts           # /api/coach/* (coach-authed)
│   │   │   ├── admin.ts           # /api/admin/* (admin-authed)
│   │   │   └── webhooks.ts        # POST /api/webhooks/shopify
│   │   ├── services/
│   │   │   ├── email.ts           # Resend wrapper + templates
│   │   │   └── shopify.ts         # Draft Order creation
│   │   ├── lib/
│   │   │   └── cleanup.ts         # node-cron: expire pending bookings
│   │   └── index.ts               # App bootstrap, route mounting
│   ├── drizzle.config.ts
│   ├── package.json
│   └── tsconfig.json
│
├── web/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── api.ts             # Typed fetch wrapper, all API calls
│   │   │   └── components/
│   │   │       ├── NZMap.svelte           # SVG map with region click
│   │   │       ├── CoachCard.svelte       # Coach discovery card
│   │   │       ├── TimeSlotPicker.svelte  # Private booking calendar
│   │   │       ├── BookingForm.svelte     # Parent + child details form
│   │   │       └── GroupLessonCard.svelte # Group event card
│   │   ├── routes/
│   │   │   ├── +layout.svelte          # Root: fonts, global nav shell
│   │   │   ├── +page.svelte            # Home: hero + map + coach cards
│   │   │   ├── coaches/[id]/
│   │   │   │   ├── +page.server.ts     # SSR: load coach + lessons
│   │   │   │   └── +page.svelte        # Coach profile + booking UI
│   │   │   ├── book/confirm/
│   │   │   │   └── +page.svelte        # "Booking submitted" holding page
│   │   │   ├── login/
│   │   │   │   ├── +page.server.ts     # Form action: POST /api/auth/login
│   │   │   │   └── +page.svelte
│   │   │   ├── admin/
│   │   │   │   ├── +layout.server.ts   # Auth guard: admin role
│   │   │   │   ├── +layout.svelte      # Admin sidebar layout
│   │   │   │   ├── +page.svelte        # Bookings overview
│   │   │   │   ├── coaches/
│   │   │   │   │   ├── +page.svelte        # Coach list + add
│   │   │   │   │   └── [id]/+page.svelte   # Edit coach
│   │   │   │   └── lessons/+page.svelte    # All group lessons
│   │   │   └── coach/
│   │   │       ├── +layout.server.ts   # Auth guard: coach role
│   │   │       ├── +layout.svelte      # Coach sidebar layout
│   │   │       ├── +page.svelte        # Upcoming lessons
│   │   │       ├── availability/+page.svelte
│   │   │       ├── lessons/
│   │   │       │   ├── +page.svelte        # Own group lessons
│   │   │       │   └── new/+page.svelte    # Create group lesson
│   │   │       └── profile/+page.svelte
│   │   ├── app.css    # Design system: custom properties, reset, base
│   │   └── app.html
│   ├── static/
│   │   └── nz-map.svg             # NZ regions SVG
│   ├── svelte.config.js
│   ├── vite.config.ts
│   └── package.json
│
├── ecosystem.config.js    # PM2 app config
├── nginx.conf             # Nginx site config template
└── package.json           # Root workspace scripts (dev, build, migrate)
```

---

## 3. Data Model

All monetary values stored as integers in NZD cents (e.g., 7500 = $75.00).

```sql
-- users: admin and coach accounts only. Parents are never users.
users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           VARCHAR(10)  NOT NULL,  -- 'admin' | 'coach'
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
)

-- coaches: one per sponsored rider
coaches (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID NOT NULL REFERENCES users(id),
  name           VARCHAR(255) NOT NULL,
  bio            TEXT,
  photo_url      VARCHAR(500),
  city           VARCHAR(100) NOT NULL,
  instagram      VARCHAR(100),
  specialties    TEXT[]       NOT NULL DEFAULT '{}',  -- e.g. ['Park', 'Street', 'Freestyle']
  hourly_rate    INTEGER      NOT NULL,               -- NZD cents, for private lessons
  is_active      BOOLEAN      NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
)

-- availability_slots: recurring weekly windows a coach takes private bookings
-- e.g. day_of_week=2 (Tue), start_time='15:00', end_time='18:00'
-- means lessons can start at 15:00 or 16:00 (1 hour each)
availability_slots (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id       UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
  day_of_week    SMALLINT     NOT NULL,   -- 0=Sun through 6=Sat
  start_time     TIME         NOT NULL,
  end_time       TIME         NOT NULL
)

-- group_lessons: events created by coaches
group_lessons (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id          UUID NOT NULL REFERENCES coaches(id),
  title             VARCHAR(255) NOT NULL,
  description       TEXT,
  location_name     VARCHAR(255) NOT NULL,
  city              VARCHAR(100) NOT NULL,
  starts_at         TIMESTAMPTZ  NOT NULL,
  duration_minutes  INTEGER      NOT NULL DEFAULT 60,
  max_participants  INTEGER      NOT NULL,
  price_nzd         INTEGER      NOT NULL,  -- NZD cents
  status            VARCHAR(20)  NOT NULL DEFAULT 'open',  -- open|full|cancelled
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT now()
)

-- bookings: one row per lesson booked
bookings (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id               UUID NOT NULL REFERENCES coaches(id),
  group_lesson_id        UUID REFERENCES group_lessons(id),  -- null = private
  booking_type           VARCHAR(10)  NOT NULL,  -- 'private' | 'group'
  parent_name            VARCHAR(255) NOT NULL,
  parent_email           VARCHAR(255) NOT NULL,
  child_name             VARCHAR(255) NOT NULL,
  child_age              SMALLINT,
  lesson_date            DATE,                    -- private only
  start_time             TIME,                    -- private only
  end_time               TIME,                    -- private only
  shopify_draft_order_id VARCHAR(100),
  shopify_order_id       VARCHAR(100),
  shopify_order_number   VARCHAR(50),
  status                 VARCHAR(20)  NOT NULL DEFAULT 'pending_payment',
  -- pending_payment | confirmed | cancelled
  notes                  TEXT,
  expires_at             TIMESTAMPTZ,             -- pending_payment TTL: 30 min
  created_at             TIMESTAMPTZ  NOT NULL DEFAULT now()
)

-- Indexes
CREATE INDEX idx_bookings_coach_id      ON bookings(coach_id);
CREATE INDEX idx_bookings_status        ON bookings(status);
CREATE INDEX idx_bookings_expires_at    ON bookings(expires_at) WHERE status = 'pending_payment';
CREATE INDEX idx_group_lessons_coach_id ON group_lessons(coach_id);
CREATE INDEX idx_group_lessons_city     ON group_lessons(city);
CREATE INDEX idx_availability_coach_id  ON availability_slots(coach_id);
```

---

## 4. API Routes

### 4.1 Public (no auth)

```
GET  /api/coaches
  ?city=Auckland
  Returns: Coach[] (active only, with specialties, rate, upcoming group lessons count)

GET  /api/coaches/:id
  Returns: Coach + upcoming group_lessons[]

GET  /api/coaches/:id/slots
  ?from=2026-06-01&to=2026-06-14
  Returns: { date: string, slots: { start: string, end: string }[] }[]
  Logic: expand availability_slots for date range, subtract confirmed bookings

GET  /api/lessons
  ?city=Auckland
  Returns: GroupLesson[] with coach name, spots remaining

POST /api/bookings
  Body: {
    coach_id, booking_type, parent_name, parent_email,
    child_name, child_age?,
    // private:
    lesson_date?, start_time?,
    // group:
    group_lesson_id?,
    notes?
  }
  Returns: { booking_id, checkout_url }
  Side effects:
    - Creates booking with status=pending_payment, expires_at=now+30min
    - Creates Shopify Draft Order with booking_id in properties
    - Returns Shopify invoice_url as checkout_url

POST /api/webhooks/shopify
  Header: X-Shopify-Hmac-Sha256 (HMAC verified)
  Topic: orders/paid
  Side effects:
    - Finds booking by shopify_draft_order_id in order properties
    - Sets status=confirmed, stores shopify_order_id
    - Sends confirmation email to parent
    - Sends notification email to coach
    - If group: checks if group_lesson hits max_participants → sets status=full
```

### 4.2 Auth

```
POST /api/auth/login   { email, password } → sets JWT httpOnly cookie, returns { role }
POST /api/auth/logout  → clears cookie
GET  /api/auth/me      → { id, email, role } or 401
```

### 4.3 Coach (JWT required, role=coach)

```
GET  /api/coach/me
PUT  /api/coach/me        { bio, photo_url, instagram, specialties }
GET  /api/coach/bookings  ?status=confirmed&from=&to=
GET  /api/coach/availability
PUT  /api/coach/availability   { slots: { day_of_week, start_time, end_time }[] }
                               (replaces all existing slots for this coach)
GET  /api/coach/lessons
POST /api/coach/lessons   { title, description, location_name, city, starts_at,
                            duration_minutes, max_participants, price_nzd }
PUT  /api/coach/lessons/:id
DELETE /api/coach/lessons/:id  → sets status=cancelled
```

### 4.4 Admin (JWT required, role=admin)

```
GET  /api/admin/coaches
POST /api/admin/coaches   { name, bio, photo_url, city, instagram, specialties,
                            hourly_rate, email, password }
                          (creates user + coach in transaction)
PUT  /api/admin/coaches/:id
GET  /api/admin/bookings  ?status=&coach_id=&from=&to=&type=
GET  /api/admin/lessons   ?city=&coach_id=&status=
```

---

## 5. Auth Design

- JWT signed with HS256, 15-day expiry, stored in httpOnly `SameSite=Lax` cookie
- Cookie is set by Hono on `/api/auth/login`, cleared on `/api/auth/logout`
- SvelteKit `+layout.server.ts` on admin/coach routes calls `GET /api/auth/me` — if 401, redirect to `/login`
- SvelteKit server-side `+layout.server.ts` calls use `event.fetch` which does not auto-forward cookies to external origins. The API client must read `event.cookies.get('session')` and pass it manually as a `Cookie` header on server-side requests to Hono.
- No refresh tokens in v1 — 15-day session is sufficient; re-login on expiry
- Passwords hashed with bcrypt (12 rounds)
- Admin creates coach accounts — no self-registration

---

## 6. Shopify Integration (Draft Orders)

No pre-created Shopify products needed. When a booking is submitted:

1. Call `POST /admin/api/2024-01/draft_orders.json` with:
   ```json
   {
     "draft_order": {
       "line_items": [{
         "title": "Private Scooter Coaching with Jordan Mills",
         "price": "75.00",
         "quantity": 1,
         "properties": [
           { "name": "booking_id", "value": "<uuid>" },
           { "name": "Date", "value": "Saturday 6 June 2026" },
           { "name": "Time", "value": "3:00pm – 4:00pm" },
           { "name": "Child", "value": "Alex (age 10)" },
           { "name": "Location", "value": "Nelson Skate Park" }
         ]
       }],
       "note": "Sleeper Coaching Hub booking",
       "use_customer_default_address": false
     }
   }
   ```
2. Response includes `invoice_url` — redirect parent to this URL
3. Parent completes checkout on Shopify (existing store, existing payment methods)
4. Shopify fires `orders/paid` webhook to `POST /api/webhooks/shopify`
5. We verify HMAC, find booking by `booking_id` in line item properties, confirm it

**Webhook registration:** Done once via Shopify admin or API on deployment.
**HMAC verification:** `X-Shopify-Hmac-Sha256` header against `SHOPIFY_WEBHOOK_SECRET`.

---

## 7. Availability & Slot Logic

Coaches set recurring weekly windows (e.g., Tue 15:00–18:00). From these, we generate available 60-minute slots:

```
Tuesday 15:00–18:00 → slots at 15:00, 16:00, 17:00
```

To get available slots for a date range:
1. For each day in the range, find matching `availability_slots` by `day_of_week`
2. Generate all possible lesson start times within the window
3. Query confirmed bookings for that coach in that date range
4. Remove taken slots from the generated list
5. Return remaining slots

Booking hold: when `POST /api/bookings` is called, the booking is created with `status=pending_payment` and `expires_at=now+30min`. This slot is treated as taken during availability calculation. A cron job runs every 5 minutes and deletes expired pending bookings, releasing the slot.

---

## 8. Public UX Flow

### Home Page
- Full-bleed dark hero: "Find your kid a scooter coach" — brief copy, CTA scrolls to map
- NZ SVG map section: regions glow on hover, click selects region
- On region select: coach cards animate in on the right (desktop) or below (mobile)
- Each card: coach photo, name, city, specialty pills, rate, "View Coach" CTA
- "No coaches in your area yet" state if empty

### Coach Profile Page (SSR)
- Hero: full-width coach photo, name, city, Instagram link
- Bio
- Two tabbed sections: **Book Private** and **Group Lessons**
- **Book Private tab:**
  - Week-view date picker (7 days forward, no past dates)
  - Available time slots shown as buttons (greyed if taken)
  - On slot select: booking form slides in (parent name, email, child name, age, notes)
  - Submit → POST /api/bookings → redirect to Shopify invoice_url
- **Group Lessons tab:**
  - Cards for upcoming group lessons (date, time, location, spots left, price)
  - "Join" → booking form (same fields) → Shopify redirect

### Booking Confirm Page
- After Shopify checkout redirect (Shopify redirects back to a URL we specify)
- "Your booking is in! Check your email for confirmation."
- Shopify will fire webhook async; email arrives once payment clears

---

## 9. Admin Dashboard

Routes: `/admin/*`, server-side auth guard (role=admin).

**Sidebar nav:** Bookings | Coaches | Group Lessons

**Bookings page (default):**
- Table: date, child, parent email, coach, type, status, Shopify order number
- Filters: coach, status, date range, type (private/group)
- No create — bookings come from the public site

**Coaches page:**
- Table: name, city, rate, active toggle, edit button
- "Add Coach" form: all coach fields + email + password for their login
- Edit coach: update bio, photo URL, rate, city, specialties, active status

**Group Lessons page:**
- Table: coach, title, date, city, spots (filled/max), status
- Read-only (coaches manage their own lessons)

---

## 10. Coach Dashboard

Routes: `/coach/*`, server-side auth guard (role=coach).

**Sidebar nav:** Lessons | Availability | Group Lessons | Profile

**Lessons page (default):**
- Upcoming confirmed bookings list: date, time, child name, age, type, notes
- Past lessons tab

**Availability page:**
- Weekly grid: days of week × time slots (08:00–20:00 in 30-min increments)
- Click to toggle available/unavailable
- "Save" replaces all slots via `PUT /api/coach/availability`
- Visual: available slots shown in accent colour

**Group Lessons page:**
- Own upcoming group lessons: title, date, spots filled, status
- "Create Group Lesson" button → form: title, description, location, city, date/time, max participants, price
- Edit/cancel existing lessons

**Profile page:**
- Update bio, photo URL, Instagram handle, specialties
- Cannot change email or rate (admin-controlled)

---

## 11. Design System

### Colours

```css
--color-bg:           #0A0A0A;   /* page background */
--color-surface:      #141414;   /* cards, panels */
--color-border:       #242424;   /* dividers, input borders */
--color-accent:       #FF4D00;   /* primary CTA, highlights */
--color-accent-dim:   #FF4D0020; /* accent with opacity for hovers */
--color-text-primary: #F0F0F0;   /* headings, primary copy */
--color-text-muted:   #808080;   /* secondary copy, labels */
--color-success:      #22C55E;   /* confirmed status */
--color-warning:      #FBBF24;   /* pending status */
--color-danger:       #EF4444;   /* cancelled, error states */
```

### Typography

Single font: **Inter** (Google Fonts, variable font — one HTTP request).

```css
--font-base: 'Inter', system-ui, sans-serif;

/* Scale */
--text-xs:  0.75rem;   /* labels, pills */
--text-sm:  0.875rem;  /* secondary copy */
--text-md:  1rem;      /* body */
--text-lg:  1.125rem;  /* card titles */
--text-xl:  1.5rem;    /* section headings */
--text-2xl: 2.25rem;   /* page headings */
--text-3xl: 3.5rem;    /* hero display */
```

### Components

**Coach Card**
- `border-radius: 12px`, dark surface, 3:4 aspect-ratio photo
- Name, city, specialty pills (small rounded tags in accent colour)
- Rate: `$75/hr`
- CTA button fills bottom of card
- Hover: `transform: translateY(-4px)`, subtle box-shadow

**NZ Map**
- SVG with named region `<path>` elements
- Default: `fill: #1A1A1A`, `stroke: #333`
- Hover: `fill: #2A2A2A`
- Selected: `fill: var(--color-accent)` at 30% opacity, stroke accent
- Smooth CSS transitions

**Time Slot Button**
- Available: `background: var(--color-surface)`, hover fills accent
- Taken: `opacity: 0.3`, cursor disabled
- Selected: `background: var(--color-accent)`, white text

**Dashboard Sidebar**
- Fixed left, `width: 240px` on desktop
- Collapses to bottom tab bar on mobile
- Active route: left accent bar + text in white

**Forms**
- Dark inputs: `background: #1A1A1A`, `border: 1px solid var(--color-border)`
- Focus: `border-color: var(--color-accent)`, no outline
- Labels: `font-size: var(--text-sm)`, `color: var(--color-text-muted)`

---

## 12. Email Notifications (Resend)

Plain HTML strings — no React Email dependency.

1. **Parent booking confirmation**
   Subject: `Your Sleeper Coaching lesson is booked`
   Body: coach name, date/time, location, child name, what to bring, contact info

2. **Coach new booking**
   Subject: `New lesson booking — [child name], [date]`
   Body: parent contact, child details, date/time, notes

3. **Cancellation (to parent)**
   Subject: `Your booking has been cancelled`
   Body: short explanation, contact info

---

## 13. Deployment

### VPS Setup

```bash
# Ubuntu 22.04, Hetzner CX22 (~€4/mo)
apt install -y nginx postgresql nodejs npm
npm install -g pm2
# Clone repo, npm install, build both apps
# Setup postgres: create db + user
# Configure .env for both api and web
# Run migrations: npm run migrate (drizzle-kit push)
# Start: pm2 start ecosystem.config.js
# SSL: certbot --nginx -d coaching.sleeperschooters.co.nz
```

### PM2 Config (`ecosystem.config.js`)

```js
module.exports = {
  apps: [
    {
      name: 'coaching-api',
      cwd: './api',
      script: 'dist/index.js',
      env: { NODE_ENV: 'production', PORT: 3001 }
    },
    {
      name: 'coaching-web',
      cwd: './web',
      script: 'build/index.js',
      env: { NODE_ENV: 'production', PORT: 3000 }
    }
  ]
}
```

### Nginx Config

```nginx
server {
    server_name coaching.sleeperschooters.co.nz;

    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Environment Variables

**api/.env:**
```
DATABASE_URL=postgresql://coaching:password@localhost:5432/coaching_hub
JWT_SECRET=<random 64-char hex>
SHOPIFY_STORE_DOMAIN=sleeperschooters.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=<private app token>
SHOPIFY_WEBHOOK_SECRET=<webhook secret>
RESEND_API_KEY=<resend key>
RESEND_FROM=bookings@sleeperschooters.co.nz
BOOKING_RETURN_URL=https://coaching.sleeperschooters.co.nz/book/confirm
```

**web/.env:**
```
PUBLIC_API_BASE=https://coaching.sleeperschooters.co.nz
```

---

## 14. Constraints & Decisions

- **No parent accounts in v1.** Reduces scope significantly. Repeat bookings require re-entering details — acceptable trade-off at launch.
- **Private lessons are fixed 1-hour duration.** Simplifies availability slot maths. Can add durations later.
- **Monetary values in cents.** Avoids floating-point rounding errors.
- **Availability is replaced wholesale on PUT.** Simpler than diffing slot arrays; the coach sets their full weekly template at once.
- **Shopify Draft Orders (not Storefront API).** Dynamic pricing per coach without pre-creating products in Shopify.
- **SVG map instead of Leaflet.** Region-level selection doesn't need a tile server. Saves ~150KB and an external dependency.
- **No password reset flow in v1.** Admin resets passwords directly via DB or a simple admin action. Add self-service reset in v2.
- **node-cron inside the Hono process** for expired booking cleanup. No external job scheduler needed at this scale.
- **Group lesson cancellation cascades:** `DELETE /api/coach/lessons/:id` sets group_lesson status=cancelled and sends cancellation emails to all confirmed-booking parents for that lesson.
- **SvelteKit adapter-node** for deployment (not serverless). Required for PM2/VPS deployment.
