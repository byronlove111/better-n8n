---
name: add-script
description: Add a new automation script, integration, cron job, or webhook to the better-n8n system. Use when a user asks to create a new script, add a new provider/integration, schedule a new job, or add a new webhook endpoint.
---

# better-n8n — Agent Guide

Bun + TypeScript + Hono automation server. Receives webhooks and runs scheduled cron jobs. Deployable on Railway or any Node-compatible host.

## Architecture

```
src/
├── config.ts               ← env vars (add new ones here)
├── index.ts                ← webhook routes (register here)
├── scheduler.ts            ← cron jobs (register here)
├── integrations/           ← API wrappers (one class per service)
├── data/
│   └── members.ts          ← team members (Discord IDs, etc.)
├── scripts/                ← business logic (one folder per script)
│   └── my-script/
│       ├── main.ts         ← entry point, always named main.ts
│       ├── types.ts        ← types + constants
│       └── parse.ts        ← parsing/transformation logic
└── lib/
    └── catch.ts            ← error notification wrapper
```

## Adding a New Script

Every script gets its own folder under `src/scripts/`. Entry point is always `main.ts`.

```ts
// src/scripts/my-script/main.ts
import { config } from '../../config'
import { Discord } from '../../integrations/discord'

const discord = new Discord(config.discord.webhookErrors)

export async function myScript(): Promise<void> {
  // business logic here
}
```

**Register as a cron job** in `src/scheduler.ts`:
```ts
import { myScript } from './scripts/my-script/main'

new Cron('0 9 * * *', async () => {
  try {
    await withErrorNotification(myScript, 'my-script')
  } catch {}
})
```

**Register as a webhook** in `src/index.ts`:
```ts
import { handleMyScript } from './scripts/my-script/main'

app.post('/webhooks/my-script', async (c) => {
  try {
    return await withErrorNotification(() => handleMyScript(c), 'my-script')
  } catch {
    return c.json({ ok: false }, 500)
  }
})
```

## Adding a New Integration

Integrations live in `src/integrations/`. They are pure API wrappers — no business logic.

```ts
// src/integrations/my-service.ts
export class MyService {
  constructor(private readonly apiKey: string) {}

  private async post(path: string, body: unknown): Promise<unknown> {
    const res = await fetch(`https://api.myservice.com${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`MyService ${path} failed [${res.status}]: ${await res.text()}`)
    return res.json()
  }
}
```

Then add the API key to `src/config.ts` and `.env.example`.

## Error Handling

Always wrap script execution with `withErrorNotification`. It sends the error to Discord and re-throws.

In cron jobs: catch the re-throw with an empty `catch {}` to avoid crashing the process.
In webhooks: the `index.ts` wrapper already handles it.

## Rules

- ❌ No business logic inside integrations
- ❌ No `services.ts` or shared singleton file
- ❌ Entry point is always `main.ts`, never `index.ts`
- ❌ Always add env vars to both `config.ts` AND `.env.example`
- ❌ Never let cron errors bubble up — wrap with `try/catch` after `withErrorNotification`
- ✅ CORS is already applied globally to `/webhooks/*`, don't add it per route
