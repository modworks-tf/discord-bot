const { SlashCommandBuilder, EmbedBuilder, quote, MessageFlags } = require('discord.js');
const dailySchema = require('../../models/daily');

const { getColor } = require('../../util/color');
const levels = require('../../util/levels');
const economy = require('../../util/economy');
const inventory = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';
const xpEmoji = '<:sparkles:1112006985399947355>';
const points = '<:points:1109566909545992303>';

const a0 = '<:1_:1151532782170947584>';
const b0 = '<:2_0:1151519940680106134>';
const b1 = '<:2_1:1151520105931489280>';
const b2 = '<:2_2:1151519877081858138>';
const c0 = '<:3_0:1151910565644615771>';
const c1 = '<:3_2:1151533630917705759>';

const data = new SlashCommandBuilder().setName('daily').setDescription('Get free rewards daily!');

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const date = new Date();
        const days = Math.floor(date / 8.64e7);
        const midnight = new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + 1, 0, 0, 0, 0);

        let result = await dailySchema.findOne({ userId });

        if (result?.claimed) {
            return await interaction.reply({
                content: `${failed} You can claim your daily reward <t:${Math.ceil(midnight.getTime() / 1000)}:R>`,
                flags: MessageFlags.Ephemeral
            });
        } else if (days > result?.last + 1) {
            await result.deleteOne();
            result = null;
        }

        const level = await levels.getLevel(guildId, userId);
        let tier = Math.floor(level / 5) + 1;

        if (level >= 45) {
            tier = 10;
        }

        let xp = Math.floor(Math.random() * (300 - 100 + 1) + 100);
        let coins = Math.floor(Math.random() * (500 - 200 + 1) + 200);

        if (tier > 1) {
            xp *= tier;
            coins *= tier;
        }

        if (!result) {
            result = await new dailySchema({ userId }).save();
        }

        const color = await getColor(guildId, userId);

        const rem = result.streak % 7;
        let progBar = a0;

        let j = 7;
        for (let i = 0; i <= j; i++) {
            if (rem > 2 && i === 3) {
                progBar += b2.repeat(2);
                j -= 2;
            }

            if (i === rem) progBar += b1;
            else if (i < rem) progBar += b2;
            else progBar += b0;
        }

        progBar += rem > 5 ? c1 : c0;
        const newStreak = result.streak + 1;

        const embed = new EmbedBuilder()
            .setTitle('Daily Reward')
            .setDescription(
                `${quote(`${coins.toLocaleString()} ${coinsEmoji} added to your balance`)}\n${quote(
                    `${xp.toLocaleString()} ${xpEmoji} added to your XP`
                )}\n\n${progBar}`
            )
            .addFields(
                { name: 'Next Reward', value: `<t:${Math.ceil(midnight.getTime() / 1000)}:R>`, inline: true },
                {
                    name: 'Streak',
                    value: `\`${newStreak}\` ${newStreak > 1 ? 'days' : 'day'}`,
                    inline: true
                }
            )
            .setColor(color);

        if (newStreak % 7 === 0) {
            let bonus = newStreak / 7;
            if (bonus > 3) bonus = 3;

            coins += 10000 * bonus;

            await inventory.addItems(guildId, userId, 'points', bonus);
            embed.addFields({
                name: 'Streak Bonus',
                value: `${coinsEmoji} \`${(10000 * bonus).toLocaleString()}\` and ${points} \`${bonus}\``
            });
        }

        await dailySchema.updateOne(
            { userId },
            {
                streak: newStreak,
                claimed: true,
                last: days
            }
        );
        await levels.addXp(xp, interaction);
        await economy.addCoins(guildId, userId, coins);

        await interaction.reply({ embeds: [embed] });
    }
};
