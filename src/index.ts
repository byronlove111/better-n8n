import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { config } from './config'
import { startScheduler } from './scheduler'
import { handleContactForm } from './scripts/contact-form/main'
import { withErrorNotification } from './lib/catch'

const app = new Hono()

app.use('/webhooks/*', cors())

app.get('/health', (c) => c.json({ ok: true, uptime: process.uptime() }))

// Example webhook — replace or add your own
app.post('/webhooks/contact-form', async (c) => {
  try {
    return await withErrorNotification(() => handleContactForm(c), 'contact-form')
  } catch {
    return c.json({ ok: false }, 500)
  }
})

startScheduler()

console.log(`[Server] Listening on port ${config.port}`)

export default {
  port: config.port,
  fetch: app.fetch,
}
