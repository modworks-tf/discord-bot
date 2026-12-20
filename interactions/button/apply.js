const { LabelBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, MessageFlags } = require('discord.js');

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
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Short)
            .setMaxLength(maxLengtS)
            .setRequired(true);

        const timezoneInput = new TextInputBuilder()
            .setCustomId('timezone')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Short)
            .setMaxLength(maxLengtS)
            .setRequired(true);

        const reasonInput = new TextInputBuilder()
            .setCustomId('reason')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(true);

        const communityInput = new TextInputBuilder()
            .setCustomId('community')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(true);

        const jobInput = new TextInputBuilder()
            .setCustomId('job')
            .setPlaceholder(placeholder)
            .setStyle(TextInputStyle.Paragraph)
            .setMaxLength(maxLengthP)
            .setRequired(false);

        const firstRow = new LabelBuilder().setLabel('Age').setTextInputComponent(ageInput);
        const secondRow = new LabelBuilder().setLabel('What is your timezone?').setTextInputComponent(timezoneInput);
        const thirdRow = new LabelBuilder().setLabel('Why do you want to become a moderator?').setTextInputComponent(reasonInput);
        const fourthRow = new LabelBuilder().setLabel('How will you help the community?').setTextInputComponent(communityInput);
        const fithRow = new LabelBuilder().setLabel('Do you have previous moderating experience?').setTextInputComponent(jobInput);

        modal.addLabelComponents(firstRow, secondRow, thirdRow, fourthRow, fithRow);
        await interaction.showModal(modal);
    }
};
