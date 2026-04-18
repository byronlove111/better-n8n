export type Member = {
  name: string
  discordId: string
}

// Add your team members here.
// discordId: right-click a user in Discord → Copy User ID (enable Developer Mode first).
export const MEMBERS = {
  alice: {
    name: 'Alice',
    discordId: 'YOUR_DISCORD_USER_ID',
  },
  bob: {
    name: 'Bob',
    discordId: 'YOUR_DISCORD_USER_ID',
  },
} satisfies Record<string, Member>
