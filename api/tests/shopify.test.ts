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
