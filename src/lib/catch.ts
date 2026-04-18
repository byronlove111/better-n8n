import { Discord } from '../integrations/discord'
import { config } from '../config'

const discord = new Discord(config.discord.webhookErrors)

export async function withErrorNotification<T>(
  fn: () => Promise<T>,
  label?: string,
): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err))
    console.error(`[ERROR]${label ? ` [${label}]` : ''}:`, error.message)
    await discord.sendError(error, label).catch(console.error)
    throw error
  }
}
