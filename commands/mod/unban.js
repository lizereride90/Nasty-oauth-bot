const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false)
    .addStringOption(opt =>
      opt.setName('userid')
        .setDescription('ID of the user to unban')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for unban')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const userId = interaction.options.getString('userid');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return interaction.editReply('❌ You don’t have permission to unban members.');
    }

    // Bot permission check
    if (!interaction.appPermissions?.has(PermissionFlagsBits.BanMembers)) {
      return interaction.editReply('❌ I need **Ban Members** permission.');
    }

    try {
      // Fetch bans
      const bans = await interaction.guild.bans.fetch();
      const bannedUser = bans.get(userId);

      if (!bannedUser) {
        return interaction.editReply('❌ This user is not banned.');
      }

      // Unban
      await interaction.guild.members.unban(userId, reason);

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x00ff00)
        .setTitle('🔓 User Unbanned')
        .setDescription(`**User ID:** ${userId}\n**Reason:** ${reason}`)
        .setFooter({ text: `Unbanned by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      console.log(`[UNBAN] ${interaction.user.tag} unbanned ${userId}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to unban user: ${err.message}`);
    }
  },
};