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
import friendGroupsRoutes from './routes/friend-groups.js'
import { startCleanupJob } from './lib/cleanup.js'

const isDev = process.env.NODE_ENV !== 'production'

const alwaysRequired = ['DATABASE_URL', 'JWT_SECRET', 'WEB_ORIGIN', 'RESEND_API_KEY', 'RESEND_FROM', 'ADMIN_EMAIL'] as const
for (const key of alwaysRequired) {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`)
}

const shopifyVars = ['SHOPIFY_STORE_DOMAIN', 'SHOPIFY_ADMIN_API_TOKEN', 'SHOPIFY_WEBHOOK_SECRET'] as const
const missingShopify = shopifyVars.filter(k => !process.env[k])
if (missingShopify.length > 0) {
  if (isDev) {
    console.warn(`[dev] Shopify vars not set (${missingShopify.join(', ')}) — booking creation and webhooks will fail`)
  } else {
    throw new Error(`Missing required env vars: ${missingShopify.join(', ')}`)
  }
}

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
app.route('/api/friend-groups', friendGroupsRoutes)

startCleanupJob()

const port = Number(process.env.PORT ?? 3001)
serve({ fetch: app.fetch, port }, () => {
  console.log(`API running on port ${port}`)
})

export default app
