const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set slowmode for the current channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .setDMPermission(false)
    .addIntegerOption(opt =>
      opt.setName('seconds')
        .setDescription('Slowmode duration in seconds (0 = off)')
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(21600) // max 6 hours
    )
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for slowmode')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const seconds = interaction.options.getInteger('seconds');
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
      // Set slowmode
      await channel.setRateLimitPerUser(seconds);

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x5865F2)
        .setTitle('⏱️ Slowmode Updated')
        .setDescription(
          seconds === 0
            ? `Slowmode has been **disabled**.\n📄 Reason: ${reason}`
            : `Slowmode set to **${seconds} seconds**.\n📄 Reason: ${reason}`
        )
        .setFooter({ text: `Updated by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Public message
      await channel.send(
        seconds === 0
          ? '⏱️ Slowmode has been disabled.'
          : `⏱️ Slowmode is now **${seconds}s**.`
      );

      console.log(`[SLOWMODE] ${interaction.user.tag} set ${seconds}s in #${channel.name}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to set slowmode: ${err.message}`);
    }
  },
};