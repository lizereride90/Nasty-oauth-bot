const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 10,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('nuke')
    .setDescription('Delete and recreate this channel (⚠️ dangerous)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const channel = interaction.channel;

    // User permission
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ You don’t have permission.');
    }

    // Bot permission
    if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ I need **Manage Channels** permission.');
    }

    try {
      // Clone channel
      const newChannel = await channel.clone();

      // Set position same
      await newChannel.setPosition(channel.position);

      // Delete old channel
      await channel.delete();

      // Send message in new channel
      const embed = new EmbedBuilder()
        .setColor(colors.success || 0xff0000)
        .setTitle('💥 Channel Nuked')
        .setDescription(`This channel has been nuked by **${interaction.user.tag}**`)
        .setTimestamp();

      await newChannel.send({ embeds: [embed] });

      console.log(`[NUKE] ${interaction.user.tag} nuked #${newChannel.name}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to nuke channel: ${err.message}`);
    }
  },
};