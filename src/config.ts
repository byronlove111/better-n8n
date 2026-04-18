function env(key: string): string {
  const val = process.env[key]
  if (!val) throw new Error(`Missing required env var: ${key}`)
  return val
}

export const config = {
  port: Number(process.env.PORT ?? 3000),

  discord: {
    webhookAlerts: env('DISCORD_WEBHOOK_ALERTS'),
    webhookErrors: env('DISCORD_WEBHOOK_ERRORS'),
  },

  gmail: {
    user1: {
      clientId: env('GMAIL_USER1_CLIENT_ID'),
      clientSecret: env('GMAIL_USER1_CLIENT_SECRET'),
      refreshToken: env('GMAIL_USER1_REFRESH_TOKEN'),
      email: env('GMAIL_USER1_EMAIL'),
    },
  },
} as const
