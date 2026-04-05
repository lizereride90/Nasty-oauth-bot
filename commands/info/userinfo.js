const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const mongoose = require('mongoose');
const User   = require('../../models/User');
const { colors } = require('../../config');
const embed = require('../../utils/embed');

module.exports = {
  cooldown: 5,

  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Display info and stats for a user')
    .addUserOption(opt =>
      opt
        .setName('target')
        .setDescription('The user to look up (defaults to you)')
        .setRequired(false)
    ),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({
        embeds: [embed.warn('`/userinfo` is only available inside a server.')],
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
    const member = await interaction.guild.members.fetch(target.id).catch(() => null);

    // Ensure a DB record exists for this user
    const dbUser = await User.findOrCreate(target.id, interaction.guild.id);
    dbUser.lastSeen = new Date();
    await dbUser.save();

    const roles = member?.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position)
      .map(r => r.toString())
      .slice(0, 8) // cap at 8 so the embed doesn't explode
      .join(' ') || 'None';

    const joinedServer = member?.joinedTimestamp
      ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`
      : 'Unknown';
    const roleCount = member ? Math.max(member.roles.cache.size - 1, 0) : 0;

    const embed = new EmbedBuilder()
      .setColor(member?.displayHexColor ?? colors.primary)
      .setAuthor({ name: target.tag, iconURL: target.displayAvatarURL({ dynamic: true }) })
      .setThumbnail(target.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: 'ID',           value: target.id,                              inline: true  },
        { name: 'Joined Server',value: joinedServer,                           inline: true  },
        { name: 'Account Age',  value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
        { name: 'XP / Level',   value: `${dbUser.xp} XP — Level ${dbUser.level}`, inline: true },
        { name: 'Commands Run', value: `${dbUser.totalCmds}`,                  inline: true  },
        { name: `Roles [${roleCount}]`, value: roles, inline: false  }
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
