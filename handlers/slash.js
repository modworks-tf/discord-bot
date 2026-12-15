const path = require('node:path');
const fs = require('node:fs');
const { REST } = require('@discordjs/rest');
const { Routes } = require('discord.js');
const { clientId, guildId, token } = require('../config');

module.exports = async client => {
    const commands = [];
    const guildCommands = [];

    const foldersPath = path.join(__dirname, '..', 'commands');
    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const filesPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(filesPath);

        for (const file of commandFiles) {
            const filePath = path.join(filesPath, file);
            const command = require(filePath);

            client.commands.set(command.data.name, command);

            if (command?.global) {
                commands.push(command.data.toJSON());
            } else {
                guildCommands.push(command.data.toJSON());
            }
        }
    }

    const rest = new REST({ version: '10' }).setToken(token);

    try {
        const data = await rest.put(Routes.applicationCommands(clientId), { body: commands });
        const data2 = await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: guildCommands });
        console.log(`Successfully registered ${data.length + data2.length} application (/) commands`);
    } catch (error) {
        console.error(error);
    }
};
