const schedule = require('node-schedule');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, userMention, messageLink } = require('discord.js');

const giveawaySchema = require('../models/giveaways');
const { guildId } = require('../config');

const winnerRoleId = '1037790729847717919';
const rule = '0 */30 * * * *';

module.exports = client => {
    schedule.scheduleJob(rule, async () => {
        const results = await giveawaySchema.find({ guildId });

        if (!results) return;

        for (const r of results) {
            const obj = r.toObject();

            if (!obj.steamTrade || !obj?.winners.length || obj?.claimed.length === obj.winnerCount) continue;

            const { entries, winners, claimed, winnerCount, channelId, messageId, prize, embedColorEnd } = obj;

            for (const w of winners) {
                if (claimed.includes(w[0])) continue;
                if (w[1] > Date.now()) continue;

                const i = winners.findIndex(wId => wId.includes(w[0])); // old index number

                const uniqueEntries = [...entries].filter(entrant => {
                    const i2 = winners.findIndex(wId => wId[0] === entrant[0]);

                    if (i2 === -1) return true;
                    else return false;
                });

                if (!uniqueEntries.length) continue;

                const newDeadline = Date.now() + 60 * 60 * 48 * 1000;
                const newWinnerId = uniqueEntries[Math.floor(Math.random() * uniqueEntries.length)][0];

                winners.splice(i, 1);
                winners.push([newWinnerId, newDeadline]);

                r.winners = winners;
                await r.save();

                const guild = await client.guilds.fetch(guildId);
                const channel = await guild.channels.fetch(channelId);
                const giveawayMessage = await channel.messages.fetch(messageId);

                const header = '🎉🎉 **GIVEAWAY ENDED** 🎉🎉';
                const winnerMentions = winners.map(w => userMention(w[0])).join(', ');
                const usernames = entries.map(entrant => entrant[1]);

                const giveawayEmbed = EmbedBuilder.from(giveawayMessage.embeds[0]).setDescription(
                    `${winnerCount > 1 ? 'Winners:' : 'Winner:'} ${winnerMentions}\nEntries: [${entries.length}](${
                        giveawayMessage.url
                    } "Participants\n\n${usernames.join(', ')}")`
                );

                await giveawayMessage.edit({ content: header, embeds: [giveawayEmbed] });
                await giveawayMessage.reply(
                    `The giveaway has been rerolled! The new winner is ${userMention(
                        newWinnerId
                    )}!\nPlease check your DMs :D`
                );

                const member = await guild.members.fetch(newWinnerId);

                if (!member.roles.cache.has(winnerRoleId)) {
                    await member.roles.add(winnerRoleId);
                }

                const winEmbed = new EmbedBuilder()
                    .setTitle('Congrats on winning!')
                    .setDescription(
                        `You have won **${prize}**!\nThe giveaway that is concerned: ${messageLink(
                            channelId,
                            messageId
                        )}\n\nIf you want to claim your prize, press the button below.\nYou can also reroll to give the prize to someone else.\n\nYou have until <t:${Math.ceil(
                            newDeadline / 1000
                        )}:f> to do so :D`
                    )
                    .setFooter({ text: `ID: ${messageId}` })
                    .setColor(embedColorEnd);

                if (obj.thumbnail) {
                    winEmbed.setThumbnail(obj.thumbnail);
                }

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('claim').setLabel('Claim').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('reroll').setLabel('Reroll').setStyle(ButtonStyle.Primary)
                );

                await member.send({ embeds: [winEmbed], components: [row] });
            }
        }
    });
};
