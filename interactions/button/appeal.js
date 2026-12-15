const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } = require('discord.js');

const appealSchema = require('../../models/banappeals');
const { guildId } = require('../../config');
const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'appeal',
    async execute(interaction) {
        const userId = interaction.user.id;

        const result = await appealSchema.findOne({ guildId, userId });

        if (result && !result?.reviewed) {
            return await interaction.reply(`${failed} You have already appealed the ban, and it's currently being reviewed.`);

        } else if (result && (result?.reviewed && !result?.success)) {
            return await interaction.reply(`${failed} You have already appealed the ban, and your appeal was denied.`);
        }

        const modal = new ModalBuilder().setCustomId('appeal').setTitle('Ban appeal');


        const maxLengthP = 1000;
        const placeholder = 'Your answer';

        const banReason = new TextInputBuilder()
            .setCustomId('unbanreason')
            .setLabel('Why should you be unbanned?')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(true);
            

        const row = new ActionRowBuilder().addComponents(banReason);
        modal.addComponents(row);

        await interaction.showModal(modal);
    }
};
