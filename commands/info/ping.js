const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { colors } = require('../../config');

module.exports = {
  cooldown: 5,

  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Check bot latency and API response time'),

  async execute(interaction) {
    // Send a placeholder so we can measure round-trip
    const sent = await interaction.reply({ content: 'Pinging…', fetchReply: true });

    const roundtrip = sent.createdTimestamp - interaction.createdTimestamp;
    const ws = interaction.client.ws.ping;

    const embed = new EmbedBuilder()
      .setColor(colors.primary)
      .setTitle('🏓 Pong!')
      .addFields(
        { name: 'Roundtrip', value: `\`${roundtrip}ms\``, inline: true },
        { name: 'WebSocket', value: `\`${ws}ms\``,         inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ content: '', embeds: [embed] });
  },
};
