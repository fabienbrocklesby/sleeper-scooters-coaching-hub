import {
  pgTable, uuid, varchar, text, boolean,
  timestamp, smallint, integer, time, date, doublePrecision, unique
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
  privateRateNzd: integer('private_rate_nzd').notNull().default(0),
  groupRateNzd: integer('group_rate_nzd').notNull().default(0),
  groupMaxParticipants: smallint('group_max_participants').notNull().default(8),
  bookingWindowMinDays: smallint('booking_window_min_days').notNull().default(1),
  bookingWindowMaxDays: smallint('booking_window_max_days').notNull().default(30),
  friendGroupMinParticipants: smallint('friend_group_min_participants').notNull().default(3),
  address: text('address'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  isActive: boolean('is_active').notNull().default(true),
  isSponsored: boolean('is_sponsored').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const skateparks = pgTable('skateparks', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const coachSkateparkExclusions = pgTable('coach_skatepark_exclusions', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  dayOfWeek: smallint('day_of_week').notNull(),
  skateparkId: uuid('skatepark_id').references(() => skateparks.id, { onDelete: 'cascade' }).notNull(),
}, (t) => [unique().on(t.coachId, t.dayOfWeek, t.skateparkId)])

export const availabilitySlots = pgTable('availability_slots', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  dayOfWeek: smallint('day_of_week').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull()
})

export const friendGroupRequests = pgTable('friend_group_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id, { onDelete: 'cascade' }).notNull(),
  skateparkId: uuid('skatepark_id').references(() => skateparks.id, { onDelete: 'set null' }),
  preferredDate: date('preferred_date').notNull(),
  preferredTime: time('preferred_time').notNull(),
  shareCode: varchar('share_code', { length: 12 }).notNull().unique(),
  manageToken: varchar('manage_token', { length: 32 }).notNull().unique(),
  status: varchar('status', { length: 20 }).notNull().default('pending'),
  groupLessonId: uuid('group_lesson_id'), // no .references() — breaks circular dep with groupLessons; app maintains this link
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const friendGroupSignups = pgTable('friend_group_signups', {
  id: uuid('id').defaultRandom().primaryKey(),
  requestId: uuid('request_id').references(() => friendGroupRequests.id, { onDelete: 'cascade' }).notNull(),
  parentName: varchar('parent_name', { length: 255 }).notNull(),
  parentEmail: varchar('parent_email', { length: 255 }).notNull(),
  parentPhone: varchar('parent_phone', { length: 50 }),
  childName: varchar('child_name', { length: 255 }).notNull(),
  childAge: smallint('child_age'),
  notes: text('notes'),
  bookingId: uuid('booking_id'), // no FK ref — avoids circular dep; set when booking created on approval
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const friendGroupInvites = pgTable('friend_group_invites', {
  id: uuid('id').defaultRandom().primaryKey(),
  requestId: uuid('request_id').references(() => friendGroupRequests.id, { onDelete: 'cascade' }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  joinedAt: timestamp('joined_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull()
})

export const groupLessons = pgTable('group_lessons', {
  id: uuid('id').defaultRandom().primaryKey(),
  coachId: uuid('coach_id').references(() => coaches.id).notNull(),
  friendGroupRequestId: uuid('friend_group_request_id').references(() => friendGroupRequests.id, { onDelete: 'set null' }),
  lessonType: varchar('lesson_type', { length: 20 }).notNull().default('regular'),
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
  skateparkId: uuid('skatepark_id').references(() => skateparks.id),
  bookingType: varchar('booking_type', { length: 10 }).notNull(),
  parentName: varchar('parent_name', { length: 255 }).notNull(),
  parentEmail: varchar('parent_email', { length: 255 }).notNull(),
  parentPhone: varchar('parent_phone', { length: 50 }),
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
