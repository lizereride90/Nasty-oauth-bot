const { SlashCommandBuilder } = require('discord.js');
const { guildId, invitePermissions, oauthScopes } = require('../../config');
const embed = require('../../utils/embed');
const { buildInviteUrl } = require('../../utils/oauth');

module.exports = {
  cooldown: 5,

  data: new SlashCommandBuilder()
    .setName('invite')
    .setDescription('Generate an OAuth2 invite link for this bot')
    .addBooleanOption((opt) =>
      opt
        .setName('lock_to_server')
        .setDescription('Preselect this server and disable guild switching')
        .setRequired(false)
    )
    .setDMPermission(true),

  async execute(interaction) {
    const lockToServer = interaction.options.getBoolean('lock_to_server') ?? false;
    const preferredGuildId = interaction.guildId || guildId;

    const inviteUrl = buildInviteUrl({
      applicationId: interaction.client.application?.id,
      guildId: lockToServer ? preferredGuildId : undefined,
      disableGuildSelect: lockToServer && Boolean(preferredGuildId),
    });

    if (!inviteUrl) {
      return interaction.reply({
        embeds: [
          embed.error(
            'Could not build an OAuth URL. Set `CLIENT_ID` and try again.',
            'OAuth Setup Error'
          ),
        ],
        ephemeral: true,
      });
    }

    const lines = [
      'Use this link to invite the bot:',
      `[Authorize Bot](${inviteUrl})`,
      '',
      `Scopes: \`${oauthScopes.join(', ')}\``,
      `Permission bits: \`${invitePermissions}\``,
    ];

    if (lockToServer && preferredGuildId) {
      lines.push(`Locked to guild: \`${preferredGuildId}\``);
    }

    return interaction.reply({
      embeds: [embed.info(lines.join('\n'), 'OAuth2 Invite')],
      ephemeral: true,
    });
  },
};
