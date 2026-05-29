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
