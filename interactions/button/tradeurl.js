const { LabelBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, MessageFlags } = require('discord.js');
const { guildId } = require('../../config');

const profileSchema = require('../../models/profile');
const failed = '<:failed:1109558702740078654>';

module.exports = {
	id: 'tradeurl',
	async execute(interaction) {
		const userId = interaction.user.id;
		const profile = await profileSchema.findOne({ guildId, userId });

		if (profile.tradeurl) {
			return await interaction.reply({
				content: `${failed} You have already set your Steam trade offer URL\nUse \`/steam tradeurl\` in the server if you want to change your submitted URL`,
				flags: MessageFlags.Ephemeral
			});
		}

		const maxLength = 100;
		const placeholder = 'Your URL goes here';

		const modal = new ModalBuilder().setCustomId('tradeurl').setTitle('Claim your prize');

		const tradeurlInput = new TextInputBuilder()
			.setCustomId('tradeurl')
			.setPlaceholder(placeholder)
			.setStyle(TextInputStyle.Short)
			.setMaxLength(maxLength)
			.setRequired(true);

		const firstRow = new LabelBuilder().setLabel('Steam trade offer URL').setTextInputComponent(tradeurlInput);

		modal.addLabelComponents(firstRow);
		await interaction.showModal(modal);
	}
};
