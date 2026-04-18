import { Cron } from 'croner'
import { gmailDigest } from './scripts/gmail-digest/main'
import { withErrorNotification } from './lib/catch'

export function startScheduler(): void {
  // Example cron job — replace or add your own
  new Cron('0 9 * * *', async () => {
    try {
      await withErrorNotification(gmailDigest, 'gmail-digest')
    } catch {
      // error already sent to Discord, don't crash the process
    }
  })

  console.log('[Scheduler] Started — jobs registered:')
  console.log('  • gmail-digest → every day at 9:00 AM')
}
