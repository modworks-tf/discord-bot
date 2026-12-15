const { SlashCommandBuilder } = require('discord.js');

const data = new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Gets the latency of the bot')
    .setDMPermission(true);

module.exports = {
    data,
    global: true,
    category: 'General',
    async execute(interaction) {
        const startTime = Date.now();
        await interaction.reply('🏓 Pinging...');
        const endTime = Date.now();

        await interaction.editReply(`🏓 Bot latency is \`${endTime - startTime}\` ms`);
    }
};
