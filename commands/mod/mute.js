const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout (mute) a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to mute')
        .setRequired(true)
    )
    .addIntegerOption(opt =>
      opt.setName('duration')
        .setDescription('Duration in minutes')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(40320) // max 28 days
    )
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for mute')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');
    const duration = interaction.options.getInteger('duration');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.editReply('❌ You don’t have permission to timeout members.');
    }

    // Bot permission check
    if (!interaction.appPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.editReply('❌ I need **Moderate Members** permission.');
    }

    try {
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);

      if (!member) {
        return interaction.editReply('❌ User not found in this server.');
      }

      // Prevent self mute
      if (user.id === interaction.user.id) {
        return interaction.editReply('❌ You cannot mute yourself.');
      }

      // Prevent owner mute
      if (user.id === interaction.guild.ownerId) {
        return interaction.editReply('❌ You cannot mute the server owner.');
      }

      // Role hierarchy check
      if (member.roles.highest.position >= interaction.member.roles.highest.position) {
        return interaction.editReply('❌ You cannot mute someone with equal or higher role.');
      }

      // Convert minutes → milliseconds
      const ms = duration * 60 * 1000;

      // DM before mute
      try {
        await user.send(`🔇 You have been muted in **${interaction.guild.name}** for **${duration} minute(s)**\n📄 Reason: ${reason}`);
      } catch {}

      // Apply timeout
      await member.timeout(ms, reason);

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x5865F2)
        .setTitle('🔇 User Muted')
        .setDescription(`**User:** ${user.tag}\n**Duration:** ${duration} minute(s)\n**Reason:** ${reason}`)
        .setFooter({ text: `Muted by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Console log
      console.log(`[MUTE] ${interaction.user.tag} muted ${user.tag} for ${duration}m | Reason: ${reason}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to mute user: ${err.message}`);
    }
  },
};