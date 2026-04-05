require('dotenv').config();

const { REST, Routes } = require('@discordjs/rest');
const fs   = require('fs');
const path = require('path');

const { token, clientId, guildId, requireEnv } = require('../config');

// Gather all command data from the /commands folder
function collectCommands() {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const folders = fs.readdirSync(commandsPath).sort();
  const commands = [];
  const seen = new Set();

  for (const folder of folders) {
    const folderPath = path.join(commandsPath, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;

    const files = fs.readdirSync(folderPath).filter(f => f.endsWith('.js')).sort();
    for (const file of files) {
      const filePath = path.join(folderPath, file);

      try {
        const cmd = require(filePath);
        const name = cmd?.data?.name;

        if (!name || typeof cmd.data.toJSON !== 'function') {
          console.log(`  - skipping ${file} (missing command data)`);
          continue;
        }

        if (seen.has(name)) {
          console.log(`  - skipping ${file} (duplicate name: ${name})`);
          continue;
        }

        seen.add(name);
        commands.push(cmd.data.toJSON());
        console.log(`  + ${name}`);
      } catch (err) {
        console.log(`  - failed to load ${file}: ${err.message}`);
      }
    }
  }

  return commands;
}

async function deploy() {
  requireEnv(['TOKEN', 'CLIENT_ID'], 'deploy');

  const args = process.argv.slice(2);
  const isGlobal = args.includes('--global');

  console.log('\n🚀  Discord Command Deployment\n');
  console.log('Collecting commands...');
  const commands = collectCommands();
  if (!commands.length) {
    console.error('\n❌  No commands found to deploy.');
    process.exit(1);
  }

  console.log(`\nFound ${commands.length} command(s). Deploying ${isGlobal ? 'globally' : 'to guild'}...\n`);

  const rest = new REST({ version: '10' }).setToken(token);

  try {
    if (isGlobal) {
      await rest.put(Routes.applicationCommands(clientId), { body: commands });
      console.log('✅  Global deploy complete. May take up to 1 hour to propagate.');
    } else {
      if (!guildId) {
        console.error('❌  GUILD_ID is not set in .env. Either set it or use --global flag.');
        process.exit(1);
      }
      await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
      console.log(`✅  Guild deploy complete for guild ${guildId}. Changes are instant.`);
    }
  } catch (err) {
    console.error('❌  Deploy failed:', err.message);
    process.exit(1);
  }
}

deploy();
