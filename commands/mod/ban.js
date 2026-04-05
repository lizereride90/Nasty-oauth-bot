const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to ban')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for ban')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
      return interaction.editReply('❌ You don’t have permission to ban members.');
    }

    // Bot permission check
    if (!interaction.appPermissions?.has(PermissionFlagsBits.BanMembers)) {
      return interaction.editReply('❌ I need **Ban Members** permission.');
    }

    try {
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);

      // Prevent self-ban
      if (user.id === interaction.user.id) {
        return interaction.editReply('❌ You cannot ban yourself.');
      }

      // Prevent banning owner
      if (user.id === interaction.guild.ownerId) {
        return interaction.editReply('❌ You cannot ban the server owner.');
      }

      // Role hierarchy check
      if (member && member.roles.highest.position >= interaction.member.roles.highest.position) {
        return interaction.editReply('❌ You cannot ban someone with equal or higher role.');
      }

      // Try DM user before ban
      try {
        await user.send(`🚫 You have been banned from **${interaction.guild.name}**\n📄 Reason: ${reason}`);
      } catch {}

      // Ban
      await interaction.guild.members.ban(user.id, { reason });

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0xff0000)
        .setTitle('🔨 User Banned')
        .setDescription(`**User:** ${user.tag}\n**Reason:** ${reason}`)
        .setFooter({ text: `Banned by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Console log
      console.log(`[BAN] ${interaction.user.tag} banned ${user.tag} | Reason: ${reason}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to ban user: ${err.message}`);
    }
  },
};