import { config } from '../../config'
import { Gmail } from '../../integrations/gmail'
import { Discord } from '../../integrations/discord'

const gmail = new Gmail(config.gmail.user1)
const discord = new Discord(config.discord.webhookAlerts)

// Example cron script: fetch unread emails from the last 24h and post a digest to Discord.
// Customize the search filter and message format to fit your use case.
export async function gmailDigest(): Promise<void> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)

  const ids = await gmail.search({ unread: true, after: since }, 20)
  if (ids.length === 0) return

  const subjects = await Promise.all(
    ids.map(async (id) => {
      const msg = await gmail.getMessage(id)
      return `• ${msg.headers['subject'] ?? '(no subject)'} — from ${msg.headers['from'] ?? '?'}`
    }),
  )

  await discord.send(
    [`📬 **${ids.length} unread email(s) in the last 24h**`, '', ...subjects].join('\n'),
  )
}
