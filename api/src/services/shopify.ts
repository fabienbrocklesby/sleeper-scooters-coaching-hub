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
  when: string     // e.g. "Saturday 6 June, 3:00pm – 4:00pm"
  childInfo: string // e.g. "Alex (age 10)"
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
