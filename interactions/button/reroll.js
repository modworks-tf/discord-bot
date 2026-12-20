const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, userMention, messageLink, MessageFlags } = require('discord.js');
const { guildId } = require('../../config');

const giveawaySchema = require('../../models/giveaways');

const winnerRoleId = '1037790729847717919';

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

module.exports = {
	id: 'reroll',
	async execute(interaction) {
		const userId = interaction.user.id;
		const message = interaction.message;

		const winEmbed = EmbedBuilder.from(message.embeds[0]);
		const messageId = winEmbed.data.footer.text.split('ID: ')[1];

		const giveaway = await giveawaySchema.findOne({ messageId, guildId });
		const obj = giveaway.toObject();

		const { entries, winners, claimed, winnerCount, channelId, prize, embedColorEnd, rerolled } = obj;

		const i = winners.findIndex((wId) => wId.includes(userId)); // old index number

		if (i === -1) {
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

		const uniqueEntries = [...entries].filter((entrant) => {
			const i2 = winners.findIndex((wId) => wId[0] === entrant[0]);

			if (i2 === -1) return true;
			else return false;
		});

		if (!uniqueEntries.length) {
			return await interaction.reply({
				content: `${failed} There is no one else to reroll the prize to`,
				flags: MessageFlags.Ephemeral,
			});
		}

		// Previous winners who lost the prize are only picked if there is no one else
		const freshEntries = uniqueEntries.filter((entrant) => !rerolled.includes(entrant[0]));
		const pool = freshEntries.length ? freshEntries : uniqueEntries;

		const newDeadline = Date.now() + 60 * 60 * 48 * 1000;
		const newWinnerId = pool[Math.floor(Math.random() * pool.length)][0];

		winners.splice(i, 1);
		winners.push([newWinnerId, newDeadline]);
		rerolled.push(userId);

		giveaway.winners = winners;
		giveaway.rerolled = rerolled;
		await giveaway.save();

		const guild = interaction.client.guilds.cache.get(guildId);
		const channel = await guild.channels.fetch(channelId);
		const giveawayMessage = await channel.messages.fetch(messageId);

		const header = '🎉🎉 **GIVEAWAY ENDED** 🎉🎉';
		const winnerMentions = winners.map((w) => userMention(w[0])).join(', ');
		const usernames = entries.map((entrant) => entrant[1]);

		const giveawayEmbed = EmbedBuilder.from(giveawayMessage.embeds[0]).setDescription(
			`${winnerCount > 1 ? 'Winners:' : 'Winner:'} ${winnerMentions}\nEntries: [${entries.length}](${
				giveawayMessage.url
			} "Participants\n\n${usernames.join(', ')}")`
		);

		await giveawayMessage.edit({ content: header, embeds: [giveawayEmbed] });
		await giveawayMessage.reply(
			`The giveaway has been rerolled! The new winner is ${userMention(
				newWinnerId
			)}!\nPlease use \`/prize\` to claim your prize :D`
		);
		await interaction.reply({ content: `${success} Giveaway has been rerolled`, flags: MessageFlags.Ephemeral });

		const member = await guild.members.fetch(newWinnerId);

		if (!member.roles.cache.has(winnerRoleId)) {
			await member.roles.add(winnerRoleId);
		}
	},
};
