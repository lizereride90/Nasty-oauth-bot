const { EmbedBuilder } = require('discord.js');
const { colors } = require('../config');

// Small helpers so commands don't repeat boilerplate

const embed = {
  success: (description, title = null) => {
    const e = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(description);
    if (title) e.setTitle(title);
    return e;
  },

  error: (description, title = 'Something went wrong') => {
    return new EmbedBuilder()
      .setColor(colors.error)
      .setTitle(title)
      .setDescription(description);
  },

  info: (description, title = null) => {
    const e = new EmbedBuilder()
      .setColor(colors.primary)
      .setDescription(description);
    if (title) e.setTitle(title);
    return e;
  },

  warn: (description) => {
    return new EmbedBuilder()
      .setColor(colors.warning)
      .setDescription(description);
  },
};

module.exports = embed;
