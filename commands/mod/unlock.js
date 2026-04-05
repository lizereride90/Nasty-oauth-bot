const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Unlock the current channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.channel;

    // Permission checks
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ You don’t have permission.');
    }

    if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ I need **Manage Channels** permission.');
    }

    try {
      // Allow sending messages
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: null // reset
      });

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x00ff00)
        .setTitle('🔓 Channel Unlocked')
        .setDescription('This channel has been unlocked.')
        .setFooter({ text: `Unlocked by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      await channel.send('🔓 This channel is now unlocked.');

      console.log(`[UNLOCK] ${interaction.user.tag} unlocked #${channel.name}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to unlock channel: ${err.message}`);
    }
  },
};