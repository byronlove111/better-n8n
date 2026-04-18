import { google } from 'googleapis'

type Credentials = {
  clientId: string
  clientSecret: string
  refreshToken: string
}

export type SearchFilter = {
  from?: string
  subject?: string
  unread?: boolean
  after?: Date
}

export type GmailMessage = {
  id: string
  html: string
  headers: Record<string, string>
}

export class Gmail {
  private readonly client: ReturnType<typeof google.gmail>

  constructor(credentials: Credentials) {
    const auth = new google.auth.OAuth2(credentials.clientId, credentials.clientSecret)
    auth.setCredentials({ refresh_token: credentials.refreshToken })
    this.client = google.gmail({ version: 'v1', auth })
  }

  private buildQuery(filter: SearchFilter): string {
    const parts: string[] = []
    if (filter.from) parts.push(`from:${filter.from}`)
    if (filter.subject) parts.push(`subject:(${filter.subject})`)
    if (filter.unread) parts.push('is:unread')
    if (filter.after) {
      const d = filter.after
      parts.push(`after:${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`)
    }
    return parts.join(' ')
  }

  async search(filter: SearchFilter, maxResults = 10): Promise<string[]> {
    const q = this.buildQuery(filter)
    console.log(`[Gmail] query: "${q}"`)
    const res = await this.client.users.messages.list({
      userId: 'me',
      q,
      maxResults,
    })
    console.log(`[Gmail] results: ${res.data.messages?.length ?? 0}`)
    return res.data.messages?.map((m) => m.id!).filter(Boolean) ?? []
  }

  async getMessage(id: string): Promise<GmailMessage> {
    const res = await this.client.users.messages.get({ userId: 'me', id, format: 'full' })
    const msg = res.data

    const headers: Record<string, string> = {}
    for (const h of msg.payload?.headers ?? []) {
      if (h.name && h.value) headers[h.name.toLowerCase()] = h.value
    }

    let html = ''

    const extractHtml = (part: typeof msg.payload): void => {
      if (!part) return
      if (part.mimeType === 'text/html' && part.body?.data) {
        html = Buffer.from(part.body.data, 'base64').toString('utf-8')
        return
      }
      for (const sub of part.parts ?? []) {
        extractHtml(sub)
        if (html) return
      }
    }

    if (msg.payload) extractHtml(msg.payload)
    if (!html) throw new Error(`No HTML content in message ${id}`)

    return { id, html, headers }
  }

  async markAsRead(id: string): Promise<void> {
    await this.client.users.messages.modify({
      userId: 'me',
      id,
      requestBody: { removeLabelIds: ['UNREAD'] },
    })
  }
}
