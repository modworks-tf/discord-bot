const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const modSchema = require('../../models/mods');

const data = new SlashCommandBuilder().setName('mods').setDescription('Views the list of TF2 mods by iMicro');

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const mods = await modSchema.find();

        const embed = new EmbedBuilder()
            .setTitle('TF2 Mods')
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setColor('#242429');

        let text = '';

        for (let i = 0; i < mods.length; i++) {
            const { name, link } = mods[i];
            text += `${i + 1}. [${name}](${link})\n`;
        }

        embed.setDescription(text || 'No mods added yet');

        await interaction.reply({ embeds: [embed] });
    }
};
