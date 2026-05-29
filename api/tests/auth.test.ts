import { describe, it, expect } from 'vitest'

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
