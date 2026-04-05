const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');
const Warn = require('../../models/Warn');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View warnings of a user')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .setDMPermission(false)
    .addUserOption(opt =>
      opt.setName('user')
        .setDescription('User to check warnings for')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = interaction.options.getUser('user');

    // Permission check
    if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      return interaction.editReply('❌ You don’t have permission to view warnings.');
    }

    try {
      const data = await Warn.findOne({
        userId: user.id,
        guildId: interaction.guild.id
      });

      if (!data || data.warns.length === 0) {
        return interaction.editReply(`✅ ${user.tag} has no warnings.`);
      }

      // Format warns
      const warnList = data.warns
        .map((w, i) => {
          const date = new Date(w.date).toLocaleDateString();
          return `**${i + 1}.** ${w.reason}\n👮 <@${w.moderator}> • 📅 ${date}`;
        })
        .slice(0, 10) // limit (Discord embed safe)
        .join('\n\n');

      const embed = new EmbedBuilder()
        .setColor(colors.success || 0xffcc00)
        .setTitle(`⚠️ Warnings for ${user.tag}`)
        .setDescription(warnList)
        .setFooter({ text: `Total warns: ${data.warns.length}` })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      console.log(`[WARNINGS] ${interaction.user.tag} checked ${user.tag}`);

    } catch (err) {
      console.error(err);
      return interaction.editReply(`❌ Failed to fetch warnings: ${err.message}`);
    }
  },
};