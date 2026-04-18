import { google } from 'googleapis'
import { createServer } from 'http'

// Usage: CLIENT_ID=xxx CLIENT_SECRET=xxx bun utils/get-gmail-token.ts
const CLIENT_ID = process.env.CLIENT_ID
const CLIENT_SECRET = process.env.CLIENT_SECRET

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Usage: CLIENT_ID=xxx CLIENT_SECRET=xxx bun utils/get-gmail-token.ts')
  process.exit(1)
}

const REDIRECT_URI = 'http://localhost:4242/callback'
const SCOPES = ['https://mail.google.com/']

const auth = new google.auth.OAuth2(CLIENT_ID, CLIENT_SECRET, REDIRECT_URI)

const url = auth.generateAuthUrl({
  access_type: 'offline',
  scope: SCOPES,
  prompt: 'consent',
})

console.log('\n👉 Open this URL in your browser:\n')
console.log(url)
console.log('\nWaiting for callback...\n')

const server = createServer(async (req, res) => {
  const code = new URL(req.url!, 'http://localhost:4242').searchParams.get('code')
  if (!code) {
    res.end('No code')
    return
  }

  const { tokens } = await auth.getToken(code)

  res.end('<h1>Done! You can close this tab.</h1>')
  server.close()

  console.log('\n✅ Your refresh token:')
  console.log(tokens.refresh_token)
  console.log('\nPaste this into GMAIL_USER1_REFRESH_TOKEN in your .env or Railway variables.')
  process.exit(0)
})

server.listen(4242)
