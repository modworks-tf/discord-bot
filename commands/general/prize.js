const { SlashCommandBuilder, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, messageLink, MessageFlags } = require('discord.js');
const giveawaySchema = require('../../models/giveaways');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
	.setName('prize')
	.setDescription('Claims your winnings from giveaways you have won')
	.addStringOption((opt) =>
		opt.setName('giveaway').setDescription('The giveaway you want to claim').setAutocomplete(true).setRequired(true)
	);

module.exports = {
	data,
	category: 'General',
	async execute(interaction) {
		const guildId = interaction.guildId;
		const userId = interaction.user.id;

		const giveawayId = interaction.options.getString('giveaway');

		const result = await giveawaySchema.findOne({ guildId, messageId: giveawayId });
		const giveaway = result.toObject();

		const winners = giveaway.winners.map((entry) => entry[0]);

		const { channelId, claimed, prize, embedColorEnd } = giveaway;

		if (!winners.includes(userId)) {
			return await interaction.reply({
				content: `${failed} You are currently not one of the winners of this giveaway`,
				flags: MessageFlags.Ephemeral,
			});
		}

		if (winners.length === claimed.length) {
			return await interaction.reply({ content: `${failed} You have already claimed this reward`, flags: MessageFlags.Ephemeral });
		}

		const deadline = giveaway.winners[winners.indexOf(userId)][1];

		const winEmbed = new EmbedBuilder()
			.setTitle('Congrats on winning!')
			.setDescription(
				`You have won **${prize}**!\nThe giveaway that is concerned: ${messageLink(
					channelId,
					giveawayId
				)}\n\nIf you want to claim your prize, press the button below.\nYou can also reroll to give the prize to someone else.\n\nYou have until <t:${Math.ceil(
					deadline / 1000
				)}:f> to do so :D`
			)
			.setFooter({ text: `ID: ${giveawayId}` })
			.setColor(embedColorEnd);

		if (giveaway.thumbnail) {
			winEmbed.setThumbnail(giveaway.thumbnail);
		}

		const row = new ActionRowBuilder().addComponents(
			new ButtonBuilder().setCustomId('claim').setLabel('Claim').setStyle(ButtonStyle.Primary),
			new ButtonBuilder().setCustomId('reroll').setLabel('Reroll').setStyle(ButtonStyle.Primary)
		);

		await interaction.reply({ embeds: [winEmbed], components: [row], flags: MessageFlags.Ephemeral });
	},
};
