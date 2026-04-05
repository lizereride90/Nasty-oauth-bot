const { Events, ActivityType } = require('discord.js');
const logger = require('../utils/logger');

module.exports = {
  name: Events.ClientReady,
  once: true,

  execute(client) {
    const guildCount = client.guilds.cache.size;
    const userCount  = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);

    logger.banner(`${client.user.tag}  •  ${guildCount} guilds  •  ${userCount} users`);
    logger.success(`Bot is online and ready to roll.`);

    client.user.setPresence({
      activities: [{
        name: `${guildCount} servers | /help`,
        type: ActivityType.Watching,
      }],
      status: 'online',
    });
  },
};
