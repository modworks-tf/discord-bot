const { MessageFlags } = require('discord.js');
const SteamID = require('steamid');
const Long = require('long');

const { guildId } = require('../../config');
const profileSchema = require('../../models/profile');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

module.exports = {
	id: 'tradeurl',
	async execute(interaction) {
		const userId = interaction.user.id;

		const tradeurl = interaction.fields.getTextInputValue('tradeurl');
		const check = ['https://steamcommunity.com/tradeoffer/new/?', 'partner=', 'token='];

		await interaction.deferReply();

		if (!tradeurl.includes(check[0]) || !tradeurl.includes(check[1]) || !tradeurl.includes(check[2])) {
			return await interaction.editReply({
				content: `${failed} Please input a valid Steam trade offer URL`,
				flags: MessageFlags.Ephemeral
			});
		}

		const partner = tradeurl.split('partner=')[1].split('&')[0];
		const account = new Long(partner, 0x1100001).toString();
		const steamID64 = new SteamID(account).getSteamID64();

		if (!steamID64) {
			return await interaction.editReply({
				content: `${failed} Please input a valid Steam trade offer URL`,
				flags: MessageFlags.Ephemeral
			});
		}

		await profileSchema.updateOne({ guildId, userId }, { steamID64, tradeurl });
		await interaction.editReply({
			content: `${success} Submitted your Steam trade offer URL. You may now press the \`Claim\` button again.`,
			flags: MessageFlags.Ephemeral
		});
	}
};
