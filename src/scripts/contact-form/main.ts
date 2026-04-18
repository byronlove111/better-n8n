import type { Context } from 'hono'
import { config } from '../../config'
import { Discord } from '../../integrations/discord'

const discord = new Discord(config.discord.webhookAlerts)

type FormBody = {
  name: string
  email: string
  message: string
}

// Example webhook script: receive a contact form submission and post it to Discord.
// Adapt the FormBody type and message format to match your form fields.
export async function handleContactForm(c: Context): Promise<Response> {
  const body = await c.req.json<FormBody>()

  if (!body.name || !body.email || !body.message) {
    return c.json({ ok: false, error: 'Missing required fields' }, 400)
  }

  await discord.send(
    [
      '📬 **New Contact Form Submission**',
      '',
      `👤 **Name:** ${body.name}`,
      `📧 **Email:** ${body.email}`,
      `💬 **Message:** ${body.message}`,
    ].join('\n'),
  )

  return c.json({ ok: true })
}
