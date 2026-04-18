# better-n8n

A lightweight, code-first automation server built with **Bun**, **TypeScript**, and **Hono**. Run cron jobs and receive webhooks — without the overhead of n8n or Zapier.

**Stack:** Bun · TypeScript · Hono · Croner

---

## What it does

- **Cron jobs** — schedule recurring tasks (e.g. daily Gmail digest, periodic API checks)
- **Webhooks** — receive HTTP requests and trigger automations (e.g. contact form → Discord)
- **Integrations** — reusable API wrappers included for **Discord** and **Gmail** out of the box

---

## Project structure

```
src/
├── config.ts              ← env vars
├── index.ts               ← webhook routes
├── scheduler.ts           ← cron jobs
├── integrations/          ← API wrappers (Discord, Gmail, add your own)
├── data/
│   └── members.ts         ← optional: team member registry (Discord IDs, etc.)
├── scripts/               ← your automations (one folder per script)
│   ├── gmail-digest/      ← example: daily unread email digest → Discord
│   └── contact-form/      ← example: webhook receiver → Discord
└── lib/
    └── catch.ts           ← error notification wrapper
```

---

## Self-hosting

### Option 1 — Railway (recommended, free tier available)

1. Fork this repo
2. Create a new project on [Railway](https://railway.app)
3. Connect your fork → Railway will auto-detect the `railway.toml` config
4. Add your environment variables in the Railway dashboard
5. Deploy — Railway handles the rest

The server exposes a `/health` endpoint used for Railway's healthcheck.

### Option 2 — Any VPS / server

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/better-n8n.git
cd better-n8n

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env
# Edit .env with your values

# Run
bun run src/index.ts
```

Use [PM2](https://pm2.keymetrics.io/) or a systemd service to keep it running.

---

## Configuration

Copy `.env.example` to `.env` and fill in the values:

| Variable | Description |
|---|---|
| `DISCORD_WEBHOOK_ALERTS` | Discord webhook URL — general alerts channel |
| `DISCORD_WEBHOOK_ERRORS` | Discord webhook URL — errors channel |
| `GMAIL_USER1_CLIENT_ID` | Google OAuth2 client ID |
| `GMAIL_USER1_CLIENT_SECRET` | Google OAuth2 client secret |
| `GMAIL_USER1_REFRESH_TOKEN` | Gmail refresh token (see below) |
| `GMAIL_USER1_EMAIL` | Gmail address |
| `PORT` | Server port (default: `3000`) |

### Getting a Gmail refresh token

```bash
CLIENT_ID=xxx CLIENT_SECRET=xxx bun utils/get-gmail-token.ts
```

This opens a browser flow and prints your refresh token. Create your OAuth2 credentials at [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials → Create OAuth 2.0 Client ID (type: Web application, redirect URI: `http://localhost:4242/callback`). Enable the Gmail API in your project.

### Creating Discord webhooks

In your Discord server: **Server Settings → Integrations → Webhooks → New Webhook**. Copy the URL.

---

## Adding your own scripts

Every automation lives in its own folder under `src/scripts/`, always with a `main.ts` entry point.

- **Cron job** → register in `src/scheduler.ts`
- **Webhook** → register in `src/index.ts`
- **New integration** → create in `src/integrations/`, add vars to `config.ts` + `.env.example`

See `AGENTS.md` for the full conventions.

### AI-assisted development

The repo ships with agent context files for all major AI coding tools. Just ask your AI to **add a new script** or **add a new integration** — it will follow the project conventions automatically.

| Tool | File read automatically |
|---|---|
| [Claude Code](https://claude.ai/code) | `CLAUDE.md` |
| [Cursor](https://cursor.com) | `.cursor/skills/add-script/SKILL.md` |
| [GitHub Copilot](https://github.com/features/copilot) | `.github/copilot-instructions.md` |
| [Aider](https://aider.chat), Codex, others | `AGENTS.md` |

All four files contain the same project conventions.

---

## Examples included

### `gmail-digest` — Cron (daily at 9:00 AM)
Fetches unread emails from the last 24 hours and posts a digest to a Discord channel.

### `contact-form` — Webhook `POST /webhooks/contact-form`
Receives a JSON payload `{ name, email, message }` and posts it to Discord.

---

## Local development

```bash
bun install
cp .env.example .env
bun dev
```

Server runs at `http://localhost:3000`. Check `/health` to verify it's up.
