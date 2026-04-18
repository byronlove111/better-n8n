import type { Member } from '../data/members'

export class Discord {
  constructor(private readonly webhookUrl: string) {}

  static mention(target: Member | 'everyone'): string {
    return target === 'everyone' ? '@everyone' : `<@${target.discordId}>`
  }

  async send(content: string, username?: string): Promise<void> {
    const res = await fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, ...(username ? { username } : {}) }),
    })

    if (!res.ok) {
      throw new Error(`Discord webhook failed [${res.status}]: ${await res.text()}`)
    }
  }

  async sendError(err: Error, label?: string): Promise<void> {
    const title = label ? `**Error — ${label}**` : '**Error**'
    const stack = (err.stack ?? '').slice(0, 1800)
    await this.send(`${title}\n\nMessage: ${err.message}\n\`\`\`\n${stack}\n\`\`\``, 'Error Bot')
  }
}
