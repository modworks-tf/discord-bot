const path = require('node:path');
const fs = require('node:fs');
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
//A very important comment
// bro what - fred
const config = require('./config');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildVoiceStates
    ],
    partials: [Partials.Channel, Partials.Message, Partials.User, Partials.GuildMember, Partials.Reaction]
});

client.commands = new Collection();
client.cooldown = new Collection();
client.autocomplete = new Collection();
client.button = new Collection();
client.select = new Collection();
client.modal = new Collection();

client.login(config.token);

const handlersPath = path.join(__dirname, 'handlers');
const handlersFiles = fs.readdirSync(handlersPath);

for (const file of handlersFiles) {
    if (file === 'features.js') continue;

    const filePath = path.join(handlersPath, file);
    require(filePath)(client);
}

process.on('unhandledRejection', error => {
    console.error(error);
});

module.exports.client = client;
