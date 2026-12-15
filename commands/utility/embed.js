const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Creates an embed in the specified channel')
    .addChannelOption(opt =>
        opt.setName('channel').setDescription('The channel in which to send the embed').setRequired(true)
    )
    .addStringOption(opt => opt.setName('json').setDescription('The embed in JSON-form').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        const json = JSON.parse(interaction.options.getString('json'));

        try {
            const embed = new EmbedBuilder(json);
            channel.send({ embeds: [embed] });
            await interaction.reply(`${success} Embed created in ${channel}`);
        } catch (error) {
            await interaction.reply({ content: `${failed} Invalid JSON: ${error.message}`, flags: MessageFlags.Ephemeral });
        }
    }
};
