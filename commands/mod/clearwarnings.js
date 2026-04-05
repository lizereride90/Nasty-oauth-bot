const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');
const Warn = require('../../models/Warn');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('clearwarnings')
    .setDescription('Clear all warnings of a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to clear warnings for')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');

    // Permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.editReply('❌ You don’t have permission to clear warnings.');
    }

    try {
      const data = await Warn.findOne({
        userId: user.id,
        guildId: interaction.guild.id
      });

      if (!data || data.warns.length === 0) {
        return interaction.editReply(`⚠️ ${user.tag} has no warnings to clear.`);
      }

      const count = data.warns.length;

      // Clear warnings
      data.warns = [];
      await data.save();

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0x00ff00)
        .setTitle('🧹 Warnings Cleared')
        .setDescription(`All warnings for **${user.tag}** have been removed.\n📊 Cleared: ${count}`)
        .setFooter({ text: `Cleared by ${interaction.user.tag}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      // DM user
      try {
        await user.send(`🧹 Your warnings in **${interaction.guild.name}** have been cleared.`);
      } catch {}

      console.log(`[CLEAR WARNINGS] ${interaction.user.tag} cleared ${user.tag} (${count})`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to clear warnings: ${err.message}`);
    }
  },
};