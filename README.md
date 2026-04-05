# ⚡ Discord Bot Template

A production-ready, scalable Discord bot built with **discord.js v14**, **MongoDB**, and a fully modular architecture. No fluff — just clean code that works.

---

## Stack

| Layer       | Tech                              |
|-------------|-----------------------------------|
| Runtime     | Node.js 18+                       |
| Discord     | discord.js v14                    |
| Database    | MongoDB + Mongoose                |
| Config      | dotenv                            |
| Deploy      | @discordjs/rest                   |
| Dev         | nodemon                           |

---

## Project Structure

```
discord-bot/
├── commands/
│   ├── info/
│   │   ├── ping.js
│   │   ├── help.js
│   │   ├── userinfo.js
│   │   ├── rank.js
│   │   └── invite.js
│   └── mod/
│       └── purge.js
├── deploy/
│   └── deploy-commands.js
├── events/
│   ├── ready.js
│   ├── interactionCreate.js
│   └── error.js
├── handlers/
│   ├── commandHandler.js
│   └── eventHandler.js
├── models/
│   └── User.js
├── utils/
│   ├── logger.js
│   ├── cooldown.js
│   ├── embed.js
│   └── oauth.js
├── .env.example
├── .gitignore
├── config.js
├── index.js
├── package.json
└── README.md
```

---

## Setup

### 1. Clone & install

```bash
git clone <your-repo>
cd discord-bot
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
TOKEN=your_bot_token
CLIENT_ID=your_application_id
GUILD_ID=your_test_guild_id     # optional — only for guild deploys
MONGO_URI=mongodb+srv://...
DEFAULT_COOLDOWN=3
OAUTH_SCOPES=bot,applications.commands
OAUTH_PERMISSIONS=
```

**Where to get these:**
- `TOKEN` + `CLIENT_ID` → [Discord Developer Portal](https://discord.com/developers/applications) → Your App → Bot / General Information
- `MONGO_URI` → [MongoDB Atlas](https://cloud.mongodb.com) → Connect → Drivers

### 3. MongoDB Setup

1. Go to [MongoDB Atlas](https://cloud.mongodb.com) and create a free cluster
2. Create a database user with read/write access
3. Whitelist `0.0.0.0/0` (or your server IP) under Network Access
4. Copy the connection string into `MONGO_URI` — replace `<password>` with your user password

### 4. Deploy slash commands

**To your test guild (instant):**
```bash
npm run deploy
```

**Globally (takes up to 1 hour to propagate):**
```bash
node deploy/deploy-commands.js --global
```

### 5. Start the bot

```bash
# Production
npm start

# Development (auto-restart on file changes)
npm run dev
```

---

## Commands

| Command      | Description                                | Cooldown |
|--------------|--------------------------------------------|----------|
| `/ping`      | Bot latency + WebSocket ping               | 5s       |
| `/help`      | List all commands / detail on one command  | 8s       |
| `/invite`    | Build a scoped OAuth2 invite URL           | 5s       |
| `/userinfo`  | Display info and DB stats for a user       | 5s       |
| `/rank`      | XP and level progress bar                  | 5s       |
| `/purge`     | Bulk delete messages (Manage Messages)     | 5s       |

---

## Adding a New Command

1. Create a file inside `/commands/<category>/your-command.js`
2. Export `data` (SlashCommandBuilder) and `execute(interaction, client)`
3. Optionally export `cooldown` (seconds) — defaults to 3s
4. Run `npm run deploy` to register it

```js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  cooldown: 5,

  data: new SlashCommandBuilder()
    .setName('example')
    .setDescription('An example command'),

  async execute(interaction, client) {
    await interaction.reply('Hello!');
  },
};
```

That's it. The handler auto-discovers it on next boot — no registration required in any index file.

---

## OAuth2 Invite Link

Generate your invite link from the Discord Developer Portal, or use `/invite` directly in Discord.

**Portal → Your App → OAuth2 → URL Generator**
- Scopes: `bot`, `applications.commands`
- Permissions: Select what your bot needs

Or build it manually:

```
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=PERMISSIONS_INT&scope=bot%20applications.commands
```

If `OAUTH_PERMISSIONS` is not set, the bot falls back to a scoped non-admin permission set that works for standard commands and moderation basics.

---

## License

MIT
