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
