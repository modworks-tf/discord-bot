const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('restart')
    .setDescription('Restarts the bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        await interaction.reply('Bot restarting...');

        try {
            interaction.client.user.setStatus('idle');
            interaction.client.destroy();
            process.exit();
        } catch (error) {
            await interaction.editReply(`${failed} An error occured while trying to restart`);
        }
    }
};
