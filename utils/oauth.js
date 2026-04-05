const { clientId, invitePermissions, oauthScopes } = require('../config');

function looksLikeSnowflake(value) {
  return /^\d{17,22}$/.test(String(value));
}

function buildInviteUrl({
  applicationId = clientId,
  permissions = invitePermissions,
  scopes = oauthScopes,
  guildId,
  disableGuildSelect = false,
} = {}) {
  if (!applicationId || !looksLikeSnowflake(applicationId)) return null;

  const resolvedScopes = Array.isArray(scopes) && scopes.length > 0
    ? scopes
    : ['bot', 'applications.commands'];

  const params = new URLSearchParams({
    client_id: String(applicationId),
    scope: resolvedScopes.join(' '),
  });

  if (permissions) params.set('permissions', String(permissions));
  if (guildId && looksLikeSnowflake(guildId)) params.set('guild_id', String(guildId));
  if (disableGuildSelect) params.set('disable_guild_select', 'true');

  return `https://discord.com/oauth2/authorize?${params.toString()}`;
}

module.exports = { buildInviteUrl, looksLikeSnowflake };
