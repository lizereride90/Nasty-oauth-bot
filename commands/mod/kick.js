const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a user from the server')
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to kick')
        .setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason')
        .setDescription('Reason for kick')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    // User permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
      return interaction.editReply('❌ You don’t have permission to kick members.');
    }

    // Bot permission check
    if (!interaction.appPermissions?.has(PermissionFlagsBits.KickMembers)) {
      return interaction.editReply('❌ I need **Kick Members** permission.');
    }

    try {
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);

      // Prevent self-kick
      if (user.id === interaction.user.id) {
        return interaction.editReply('❌ You cannot kick yourself.');
      }

      // Prevent kicking owner
      if (user.id === interaction.guild.ownerId) {
        return interaction.editReply('❌ You cannot kick the server owner.');
      }

      // Check if member exists
      if (!member) {
        return interaction.editReply('❌ User not found in this server.');
      }

      // Role hierarchy check
      if (member.roles.highest.position >= interaction.member.roles.highest.position) {
        return interaction.editReply('❌ You cannot kick someone with equal or higher role.');
      }

      // Try DM before kick
      try {
        await user.send(`👢 You have been kicked from **${interaction.guild.name}**\n📄 Reason: ${reason}`);
      } catch {}

      // Kick
      await member.kick(reason);

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0xff9900)
        .setTitle('👢 User Kicked')
        .setDescription(`**User:** ${user.tag}\n**Reason:** ${reason}`)
        .setFooter({ text: `Kicked by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // Console log
      console.log(`[KICK] ${interaction.user.tag} kicked ${user.tag} | Reason: ${reason}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to kick user: ${err.message}`);
    }
  },
};