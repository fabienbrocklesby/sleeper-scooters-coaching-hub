import cron from 'node-cron'
import { and, eq, lt } from 'drizzle-orm'
import { db } from '../db/index.js'
import { bookings } from '../db/schema.js'

export function startCleanupJob() {
  cron.schedule('*/5 * * * *', async () => {
    try {
      const result = await db
        .delete(bookings)
        .where(and(eq(bookings.status, 'pending_payment'), lt(bookings.expiresAt, new Date())))
        .returning({ id: bookings.id })
      if (result.length > 0) {
        console.log(`Cleaned up ${result.length} expired pending booking(s)`)
      }
    } catch (err) {
      console.error('Cleanup job error:', err)
    }
  })
}
