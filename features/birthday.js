const schedule = require('node-schedule');
const { userMention } = require('discord.js');
const birthdaySchema = require('../models/birthday');
const { guildId } = require('../config');

const channelId = '792094076077473814';
const bdRoleId = '1069640878517391383';

const rule = new schedule.RecurrenceRule();
rule.hour = 0;
rule.minute = 0;
rule.tz = 'Etc/UTC';

module.exports = client => {
    schedule.scheduleJob(rule, async () => {
        const guild = client.guilds.cache.get(guildId);
        const bdRole = guild.roles.cache.get(bdRoleId);

        if (bdRole && bdRole.members.size) {
            bdRole.members.forEach((member, i) => {
                setTimeout(async () => {
                    await member.roles.remove(bdRoleId);
                }, i * 1000);
            });
        }

        const results = await birthdaySchema.find();

        for (const r of results) {
            const { userId, day, month, last } = r;
            const date = new Date();

            if (date.getDate() === day && date.getMonth() + 1 === month && date.getFullYear() !== last) {
                const channel = guild.channels.cache.get(channelId);
                const member = await guild.members.fetch(userId);

                if (member) {
                    await member.roles.add(bdRoleId);
                    await channel.send(
                        `°˖✧ 🎂🎈✨ It's ${userMention(
                            userId
                        )}'s birthday today! ✨🎈🎂 ✧˖°\nWish them a happy birthday! (◡‿◡✿)`
                    );

                    await birthdaySchema.updateOne({ userId }, { last: date.getFullYear() });
                }
            }
        }
    });
};
