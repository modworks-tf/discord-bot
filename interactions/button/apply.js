const { ActionRowBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, MessageFlags } = require('discord.js');

const applySchema = require('../../models/apply');
const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'apply',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const authorId = interaction.message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
        }

        const result = await applySchema.findOne({ guildId, userId });

        if (result) {
            const now = Date.now();
            const time = result.last;

            if (time + 1209600000 > now) {
                return await interaction.reply({
                    content: `${failed} Please wait 2 weeks after your last submission before applying again`,
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        const modal = new ModalBuilder().setCustomId('apply').setTitle('Moderator Application');

        const maxLengtS = 50;
        const maxLengthP = 1000;
        const placeholder = 'Your answer';

        const ageInput = new TextInputBuilder()
            .setCustomId('age')
            .setLabel('Age')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Short)
            .setMaxLength(maxLengtS)
            .setRequired(true);

        const timezoneInput = new TextInputBuilder()
            .setCustomId('timezone')
            .setLabel('What is your timezone?')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Short)
            .setMaxLength(maxLengtS)
            .setRequired(true);

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setLabel('Why do you want to become a moderator?')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(true);

        const communityInput = new TextInputBuilder()
            .setCustomId('community')
            .setLabel('How will you help the community?')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(true);

        const jobInput = new TextInputBuilder()
            .setCustomId('job')
            .setLabel('Do you have previous moderating experience?')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(false);

        const firstRow = new ActionRowBuilder().addComponents(ageInput);
        const secondRow = new ActionRowBuilder().addComponents(timezoneInput);
        const thirdRow = new ActionRowBuilder().addComponents(reasonInput);
        const fourthRow = new ActionRowBuilder().addComponents(communityInput);
        const fithRow = new ActionRowBuilder().addComponents(jobInput);

        modal.addComponents(firstRow, secondRow, thirdRow, fourthRow, fithRow);
        await interaction.showModal(modal);
    }
};
