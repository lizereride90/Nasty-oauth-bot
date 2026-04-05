require('dotenv').config();
const { PermissionFlagsBits } = require('discord.js');

function parsePositiveInt(raw, fallback) {
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseScopes(raw) {
  if (!raw) return ['bot', 'applications.commands'];
  return raw
    .split(/[,\s]+/)
    .map(scope => scope.trim())
    .filter(Boolean);
}

function parsePermissionBits(raw, fallback) {
  if (!raw) return fallback;
  const bits = String(raw).trim();
  return /^\d+$/.test(bits) ? bits : fallback;
}

function requireEnv(keys, context = 'runtime') {
  const missing = keys.filter((key) => !process.env[key] || !process.env[key].trim());

  if (missing.length > 0) {
    throw new Error(`[${context}] Missing required environment variables: ${missing.join(', ')}`);
  }
}

const defaultInvitePermissions = (
  PermissionFlagsBits.ViewChannel |
  PermissionFlagsBits.SendMessages |
  PermissionFlagsBits.EmbedLinks |
  PermissionFlagsBits.ReadMessageHistory |
  PermissionFlagsBits.ManageMessages
).toString();

module.exports = {
  token: process.env.TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID || null,
  mongoUri: process.env.MONGO_URI,
  oauthScopes: parseScopes(process.env.OAUTH_SCOPES || process.env.INVITE_SCOPES),
  invitePermissions: parsePermissionBits(
    process.env.OAUTH_PERMISSIONS || process.env.INVITE_PERMISSIONS,
    defaultInvitePermissions
  ),
  requireEnv,

  // Default cooldown in seconds if a command doesn't specify one
  defaultCooldown: parsePositiveInt(process.env.DEFAULT_COOLDOWN, 3),

  // Bot color palette used across embeds
  colors: {
    primary: 0x5865f2,   // blurple
    success: 0x57f287,
    warning: 0xfee75c,
    error: 0xed4245,
    neutral: 0x2b2d31,
  },

  // OAuth2 invite defaults live above (scoped permissions by default, not admin)
};
