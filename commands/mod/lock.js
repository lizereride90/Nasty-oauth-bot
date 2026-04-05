const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Lock the current channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false)
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for locking the channel')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const reason = interaction.options.getString('reason') || 'No reason provided';
    const channel = interaction.channel;

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ You don’t have permission to manage channels.');
    }

    // Bot permission check
    if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageChannels)) {
      return interaction.editReply('❌ I need **Manage Channels** permission.');
    }

    try {
      // Deny sending messages
      await channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
        SendMessages: false
      });

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0xff0000)
        .setTitle('🔒 Channel Locked')
        .setDescription(`This channel has been locked.\n📄 Reason: ${reason}`)
        .setFooter({ text: `Locked by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Public message (optional)
      await channel.send('🔒 This channel is now locked.');

      console.log(`[LOCK] ${interaction.user.tag} locked #${channel.name}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to lock channel: ${err.message}`);
    }
  },
};