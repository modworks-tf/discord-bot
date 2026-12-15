const { SlashCommandBuilder, EmbedBuilder, blockQuote, MessageFlags } = require('discord.js');

const answers = require('../../data/8ball');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('The magic 8ball gives answers to any question you may have')
    .addStringOption(opt => opt.setName('question').setDescription('The question you have').setRequired(true));

module.exports = {
    data,
    category: 'Miscellaneous',
    async execute(interaction) {
        const question = interaction.options.getString('question');
        const inventory = await items.getItems(interaction.guildId, interaction.user.id);

        if (!inventory['8ball']) {
            return await interaction.reply({ content: `${failed} You do not have an 8ball`, flags: MessageFlags.Ephemeral });
        }

        const answer = answers[Math.floor(Math.random() * answers.length)];
        const embed = new EmbedBuilder().setDescription(`🎱 ${answer}`).setColor('#242429');

        await interaction.reply({ content: blockQuote(question), embeds: [embed] });
    }
};
