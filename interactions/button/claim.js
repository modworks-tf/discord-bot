const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, messageLink, userMention, MessageFlags } = require('discord.js');
const { guildId } = require('../../config');

const giveawaySchema = require('../../models/giveaways');
const profileSchema = require('../../models/profile');

const staffChannelId = '792094533986287627'; // #staff

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

module.exports = {
	id: 'claim',
	async execute(interaction) {
		const userId = interaction.user.id;
		const message = interaction.message;

		const winEmbed = EmbedBuilder.from(message.embeds[0]);
		const messageId = winEmbed.data.footer.text.split('ID: ')[1];

		const giveaway = await giveawaySchema.findOne({ messageId, guildId });
		const obj = giveaway.toObject();

		const { winners, claimed, channelId, prize, embedColorEnd } = obj;

		if (winners.findIndex((wId) => wId.includes(userId)) === -1) {
			return await interaction.reply({
				content: `${failed} The giveaway has been rerolled, and you are not one of winners`,
				flags: MessageFlags.Ephemeral,
			});
		}

		if (claimed.includes(userId)) {
			return await interaction.reply({
				content: `${failed} You have already claimed your prize\nPlease wait for the host to send you a trade offer`,
				flags: MessageFlags.Ephemeral,
			});
		}

		const profile = await profileSchema.findOne({ guildId, userId });

		if (!profile.tradeurl) {
			const modalDescription =
				'In order for us to send you your prize, we need your Steam trade offer URL.\nYou can find it [here](<https://steamcommunity.com/my/tradeoffers/privacy>) on Steam.';

			const row = new ActionRowBuilder().addComponents(
				new ButtonBuilder().setCustomId('tradeurl').setLabel('Submit').setStyle(ButtonStyle.Primary)
			);

			return await interaction.reply({ content: modalDescription, components: [row], flags: MessageFlags.Ephemeral });
		}

		const claimedEmbed = new EmbedBuilder()
			.setTitle('Givaway prize claimed')
			.setDescription(
				`${
					interaction.user
				} has claimed the following prize: 1x **${prize}**\nThe giveaway that is concerned: ${messageLink(
					channelId,
					messageId
				)}`
			)
			.setFooter({ text: 'Please send the prize as soon as possible :D' })
			.setColor(embedColorEnd);

		if (obj.thumbnail) {
			claimedEmbed.setThumbnail(obj.thumbnail);
		}

		const row = new ActionRowBuilder().addComponents(
			new ButtonBuilder().setLabel('Send offer').setStyle(ButtonStyle.Link).setURL(profile.tradeurl),
			new ButtonBuilder().setCustomId('sent').setLabel('Mark as sent').setStyle(ButtonStyle.Success)
		);

		const authorId = giveaway.authorId;

		claimed.push(userId);
		giveaway.claimed = claimed;

		await giveaway.save();

		const guild = interaction.client.guilds.cache.get(guildId);
		const channel = await guild.channels.fetch(staffChannelId);

		await channel.send({ content: `${userMention(authorId)}`, embeds: [claimedEmbed], components: [row] });
		await interaction.reply({
			content: `${success} You have claimed your prize. Please wait for the host to send you a trade offer.`,
			flags: MessageFlags.Ephemeral,
		});
	},
};
