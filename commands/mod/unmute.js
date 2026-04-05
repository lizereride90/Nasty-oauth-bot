const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Remove timeout (unmute) from a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to unmute')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.editReply('❌ You don’t have permission to unmute members.');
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

      // Check if user is actually muted
      if (!member.isCommunicationDisabled()) {
        return interaction.editReply('⚠️ This user is not muted.');
      }

      // Remove timeout
      await member.timeout(null);

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x00ff00)
        .setTitle('🔊 User Unmuted')
        .setDescription(`**User:** ${user.tag}`)
        .setFooter({ text: `Unmuted by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Console log
      console.log(`[UNMUTE] ${interaction.user.tag} unmuted ${user.tag}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to unmute user: ${err.message}`);
    }
  },
};