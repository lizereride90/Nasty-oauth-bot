const { Collection } = require('discord.js');
const fs   = require('fs');
const path = require('path');
const logger = require('../utils/logger');

function loadCommands(client) {
  client.commands = new Collection();

  const commandsPath = path.join(__dirname, '..', 'commands');
  const folders = fs.readdirSync(commandsPath).sort();

  let loaded = 0;
  let failed = 0;

  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    const files = fs
      .readdirSync(folderPath)
      .filter(fileName => fileName.endsWith('.js'))
      .sort();

    for (const file of files) {
      const filePath = path.join(folderPath, file);

      try {
        const command = require(filePath);
        const commandName = command?.data?.name;

        if (!commandName || typeof command.execute !== 'function') {
          logger.warn(`Skipping ${file} — missing data or execute export`);
          failed++;
          continue;
        }

        if (client.commands.has(commandName)) {
          logger.warn(`Skipping ${file} — duplicate command name "/${commandName}"`);
          failed++;
          continue;
        }

        command.category = folder;
        command.filePath = filePath;

        client.commands.set(commandName, command);
        logger.cmd(`Loaded /${commandName}`);
        loaded++;
      } catch (err) {
        logger.error(`Failed to load ${file}:`, err.message);
        failed++;
      }
    }
  }

  logger.success(`Commands loaded — ${loaded} ok, ${failed} skipped`);
}

module.exports = { loadCommands };
