require('dotenv').config();

const { Client, GatewayIntentBits, Partials } = require('discord.js');
const mongoose = require('mongoose');

const { token, mongoUri, requireEnv } = require('./config');
const { loadCommands }    = require('./handlers/commandHandler');
const { loadEvents }      = require('./handlers/eventHandler');
const logger              = require('./utils/logger');

mongoose.set('strictQuery', true);

// ── Client ───────────────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember],
});

// ── Handlers ─────────────────────────────────────────────────────────────────
loadCommands(client);
loadEvents(client);

// ── Database ─────────────────────────────────────────────────────────────────
async function connectDB() {
  if (!mongoUri) {
    logger.warn('MONGO_URI not set — skipping database connection.');
    return;
  }

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10_000,
    });
    logger.db('Connected to MongoDB');
  } catch (err) {
    logger.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.warn(`Received ${signal}. Shutting down...`);

  try {
    if (client.isReady()) client.destroy();
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  } catch (err) {
    logger.error('Shutdown cleanup failed:', err.message);
  } finally {
    process.exit(0);
  }
}

// ── Global error safety net ───────────────────────────────────────────────────
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled promise rejection:', err?.stack ?? err?.message ?? err);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception:', err?.stack ?? err?.message ?? err);
  process.exit(1);
});

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// ── Boot ─────────────────────────────────────────────────────────────────────
async function boot() {
  requireEnv(['TOKEN'], 'runtime');
  await connectDB();

  try {
    await client.login(token);
  } catch (err) {
    logger.error('Failed to login:', err.message);
    process.exit(1);
  }
}

boot().catch((err) => {
  logger.error('Boot failed:', err?.stack ?? err?.message ?? err);
  process.exit(1);
});
