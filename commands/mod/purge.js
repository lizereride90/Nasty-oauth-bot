const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,
  guildOnly: true,

  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Bulk delete messages from a channel')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .setDMPermission(false)
    .addIntegerOption(opt =>
      opt
        .setName('amount')
        .setDescription('Number of messages to delete (1–100)')
        .setMinValue(1)
        .setMaxValue(100)
        .setRequired(true)
    )
    .addUserOption(opt =>
      opt.setName('target').setDescription('Only delete messages from this user').setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    if (!interaction.channel?.isTextBased()) {
      return interaction.editReply('This command only works in text channels.');
    }

    if (!interaction.appPermissions?.has(PermissionFlagsBits.ManageMessages)) {
      return interaction.editReply('I need the **Manage Messages** permission in this channel.');
    }

    const amount = interaction.options.getInteger('amount');
    const target = interaction.options.getUser('target');

    const fetchLimit = target ? 100 : amount;
    let messages = await interaction.channel.messages.fetch({ limit: fetchLimit });

    // Filter by user if provided
    if (target) messages = messages.filter(m => m.author.id === target.id);

    // Discord won't bulk delete messages older than 14 days
    const deletable = messages
      .filter(m => Date.now() - m.createdTimestamp < 14 * 24 * 60 * 60 * 1000)
      .first(amount);

    if (!deletable.length) {
      return interaction.editReply('No deletable messages found. Messages older than 14 days can\'t be bulk deleted.');
    }

    let deleted;
    try {
      deleted = await interaction.channel.bulkDelete(deletable, true);
    } catch (err) {
      return interaction.editReply(`Delete failed: ${err.message}`);
    }

    const embed = new EmbedBuilder()
      .setColor(colors.success)
      .setDescription(`🗑️ Deleted **${deleted.size}** message${deleted.size !== 1 ? 's' : ''}${target ? ` from ${target.tag}` : ''}.`);

    await interaction.editReply({ embeds: [embed] });
  },
};
