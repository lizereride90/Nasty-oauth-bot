const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { colors, defaultCooldown } = require('../../config');

module.exports = {
  cooldown: 8,

  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Browse all available commands')
    .addStringOption(opt =>
      opt
        .setName('command')
        .setDescription('Get detailed info on a specific command')
        .setRequired(false)
    ),

  async execute(interaction) {
    const { commands } = interaction.client;
    const query = interaction.options.getString('command')?.trim().toLowerCase();

    if (query) {
      const cmd = commands.get(query);
      if (!cmd) {
        return interaction.reply({
          content: `❌ No command named \`${query}\` found.`,
          ephemeral: true,
        });
      }

      const embed = new EmbedBuilder()
        .setColor(colors.primary)
        .setTitle(`/${cmd.data.name}`)
        .setDescription(cmd.data.description ?? 'No description provided.')
        .addFields(
          {
            name: 'Category',
            value: cmd.category ?? 'misc',
            inline: true,
          },
          {
            name: 'Cooldown',
            value: `${cmd.cooldown ?? defaultCooldown}s`,
            inline: true,
          }
        );

      return interaction.reply({ embeds: [embed] });
    }

    const byCategory = new Map();
    const sortedCommands = [...commands.values()].sort((a, b) =>
      a.data.name.localeCompare(b.data.name)
    );

    for (const cmd of sortedCommands) {
      const category = cmd.category ?? 'misc';
      if (!byCategory.has(category)) byCategory.set(category, []);
      byCategory.get(category).push(
        `\`/${cmd.data.name}\` — ${cmd.data.description ?? 'No description'}`
      );
    }

    const list = [...byCategory.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([category, items]) => `**${category}**\n${items.join('\n')}`)
      .join('\n\n');

    const embed = new EmbedBuilder()
      .setColor(colors.primary)
      .setTitle('Commands')
      .setDescription(list || 'No commands loaded.')
      .setFooter({ text: `Use /help <command> for details  •  ${commands.size} commands total` })
      .setTimestamp();

    return interaction.reply({ embeds: [embed] });
  },
};
