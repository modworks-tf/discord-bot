const schedule = require('node-schedule');
const { EmbedBuilder, userMention } = require('discord.js');
const giveawaySchema = require('../models/giveaways');
const { guildId } = require('../config');

const serverLogo = '<:logo:1291485965319274516>';
const winnerRoleId = '1037790729847717919';

const rule = '*/30 * * * * *';

module.exports = (client) => {
	schedule.scheduleJob(rule, async () => {
		const results = await giveawaySchema.find({ guildId, ended: false });

		if (!results) return;

		for (const r of results) {
			const obj = r.toObject();
			const { messageId, channelId, authorId, endAt, winnerCount, prize, steamTrade, embedColorEnd } = obj;

			if (endAt > Date.now()) continue;

			const guild = client.guilds.cache.get(guildId);
			const channel = await guild.channels.fetch(channelId);
			const message = await channel.messages.fetch(messageId).catch(() => null);

			// The giveaway message has been deleted
			if (!message) {
				r.ended = true;
				await r.save();
				continue;
			}

			const deadline = Date.now() + 60 * 60 * 48 * 1000; // + 48 hours

			const entries = [...obj.entries];
			const winners = [];

			while (winners.length < winnerCount && entries.length) {
				const i = Math.floor(Math.random() * entries.length);
				const member = await guild.members.fetch(entries[i][0]).catch(() => null); // Member has left the server

				if (member) winners.push([entries[i][0], deadline]);
				entries.splice(i, 1);
			}

			const header = `# ${serverLogo} The giveaway has ended`;
			const winnerMentions = winners.map((w) => userMention(w[0])).join(', ');
			const usernames = obj.entries.map((entrant) => entrant[1]);

			const giveawayEmbed = EmbedBuilder.from(message.embeds[0])
				.setDescription(
					`${winnerCount > 1 ? 'Winners:' : 'Winner:'} ${winnerMentions}\nTotal entries: [${obj.entries.length}](${
						message.url
					} "Participants\n\n${usernames.join(', ')}")`
				)
				.setFooter({ text: 'Ended' })
				.setTimestamp(endAt)
				.setColor(embedColorEnd);

			if (!winners.length) {
				giveawayEmbed.setDescription(`No winners\nTotal entries: \`${obj.entries.length}\``);
			}

			r.winners = winners;
			r.ended = true;

			await r.save();
			await message.edit({ content: header, embeds: [giveawayEmbed], components: [] });

			if (winners.length > 0) {
				if (steamTrade) {
					await message.reply(
						`Congratulations, ${winnerMentions}! You won **${prize}**!\nPlease use \`/prize\` to claim your prize :D`
					);
				} else {
					await message.reply(
						`Congratulations, ${winnerMentions}! You won **${prize}**!\nPlease contact ${userMention(
							authorId
						)} for your prize :D`
					);
					continue;
				}
			}

			for (const wId of winners) {
				const member = await guild.members.fetch(wId[0]);

				if (!member.roles.cache.has(winnerRoleId)) {
					await member.roles.add(winnerRoleId);
				}
			}
		}
	});
};
