const { Collection } = require('discord.js');
const { defaultCooldown } = require('../config');

// Map<commandName, Map<userId, expiresAt>>
const cooldowns = new Collection();

/**
 * Check whether a user is on cooldown for a command.
 * Returns { onCooldown: false } or { onCooldown: true, remaining: number }
 */
function checkCooldown(command, userId) {
  if (!cooldowns.has(command.data.name)) {
    cooldowns.set(command.data.name, new Collection());
  }

  const timestamps = cooldowns.get(command.data.name);
  const rawCooldown = Number(command.cooldown ?? defaultCooldown);
  const cooldownSeconds = Number.isFinite(rawCooldown) && rawCooldown > 0
    ? rawCooldown
    : defaultCooldown;
  const cooldownMs = cooldownSeconds * 1000;

  if (timestamps.has(userId)) {
    const expiresAt = timestamps.get(userId) + cooldownMs;
    const now = Date.now();

    if (now < expiresAt) {
      const remaining = ((expiresAt - now) / 1000).toFixed(1);
      return { onCooldown: true, remaining };
    }
  }

  timestamps.set(userId, Date.now());
  // Auto-cleanup so the collection doesn't grow forever
  setTimeout(() => timestamps.delete(userId), cooldownMs);

  return { onCooldown: false };
}

module.exports = { checkCooldown };
