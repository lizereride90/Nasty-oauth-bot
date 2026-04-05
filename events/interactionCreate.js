const { Events } = require('discord.js');
const mongoose = require('mongoose');
const { checkCooldown } = require('../utils/cooldown');
const User = require('../models/User');
const embed  = require('../utils/embed');
const logger = require('../utils/logger');

async function safeRespond(interaction, payload) {
  if (interaction.replied || interaction.deferred) {
    return interaction.followUp(payload).catch(() => null);
  }
  return interaction.reply(payload).catch(() => null);
}

async function trackCommandUsage(interaction) {
  if (!interaction.guildId || mongoose.connection.readyState !== 1) return;

  try {
    const user = await User.findOrCreate(interaction.user.id, interaction.guildId);
    user.totalCmds += 1;
    user.lastSeen = new Date();
    await user.addXp(10);
  } catch (err) {
    logger.debug('Failed to update user activity:', err.message);
  }
}

module.exports = {
  name: Events.InteractionCreate,

  async execute(interaction, client) {
    // Only handle slash commands for now — extend here for buttons, modals, etc.
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) {
      logger.warn(`Unknown command received: /${interaction.commandName}`);
      return safeRespond(interaction, {
        embeds: [embed.error('That command no longer exists. Try `/help` for the full list.')],
        ephemeral: true,
      });
    }

    if (command.guildOnly && !interaction.inGuild()) {
      return safeRespond(interaction, {
        embeds: [embed.warn('This command can only be used in a server.')],
        ephemeral: true,
      });
    }

    // Cooldown check
    const { onCooldown, remaining } = checkCooldown(command, interaction.user.id);
    if (onCooldown) {
      return safeRespond(interaction, {
        embeds: [embed.warn(`⏳ Slow down! You can use **/${command.data.name}** again in **${remaining}s**.`)],
        ephemeral: true,
      });
    }

    try {
      await command.execute(interaction, client);
      await trackCommandUsage(interaction);
      logger.cmd(`/${interaction.commandName} used by ${interaction.user.tag} in ${interaction.guild?.name ?? 'DM'}`);
    } catch (err) {
      logger.error(`Error in /${interaction.commandName}:`, err);

      const errorEmbed = embed.error(
        'Something broke on our end. The error has been logged.',
        'Command Error'
      );

      await safeRespond(interaction, { embeds: [errorEmbed], ephemeral: true });
    }
  },
};
