const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const mongoose = require('mongoose');
const User = require('../../models/User');
const { colors } = require('../../config');
const embed = require('../../utils/embed');

module.exports = {
  cooldown: 5,

  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Check your XP and level progress')
    .addUserOption(opt =>
      opt.setName('target').setDescription('User to check (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        embeds: [embed.warn('`/rank` is only available inside a server.')],
        ephemeral: true,
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return interaction.reply({
        embeds: [embed.warn('Database is not connected right now. Try again in a moment.')],
        ephemeral: true,
      });
    }

    await interaction.deferReply();

    const target = interaction.options.getUser('target') ?? interaction.user;
    const dbUser = await User.findOrCreate(target.id, interaction.guild.id);

    const xpNeeded   = dbUser.xpToNextLevel();
    const progress   = Math.min(Math.floor((dbUser.xp / xpNeeded) * 20), 20);
    const bar        = '█'.repeat(progress) + '░'.repeat(20 - progress);

    const embed = new EmbedBuilder()
      .setColor(colors.primary)
      .setAuthor({ name: target.tag, iconURL: target.displayAvatarURL({ dynamic: true }) })
      .setDescription(`**Level ${dbUser.level}**`)
      .addFields(
        { name: 'XP',       value: `${dbUser.xp} / ${xpNeeded}`, inline: true },
        { name: 'Progress', value: `\`${bar}\``,                   inline: false },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
