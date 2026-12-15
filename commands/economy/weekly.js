const { SlashCommandBuilder, EmbedBuilder, quote, MessageFlags } = require('discord.js');
const weeklySchema = require('../../models/weekly');

const { getColor } = require('../../util/color');
const levels = require('../../util/levels');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder().setName('weekly').setDescription('Get free coins weekly!');

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const today = new Date();
        const weeks = Math.floor(today / 6.048e8); // Changes every Thursday at 00:00 UTC
        const daysUntil = (11 - today.getDay()) % 7 || 7; // Thursday
        const nextDay = new Date(today.getTime() + daysUntil * 24 * 60 * 60 * 1000);
        const midnight = new Date(nextDay.getUTCFullYear(), nextDay.getUTCMonth(), nextDay.getUTCDate(), 0, 0, 0, 0);

        let result = await weeklySchema.findOne({ userId });

        if (result?.last === weeks) {
            return await interaction.reply({
                content: `${failed} You can claim your weekly reward <t:${Math.ceil(midnight.getTime() / 1000)}:R>`,
                flags: MessageFlags.Ephemeral
            });
        }

        const level = await levels.getLevel(guildId, userId);
        let tier = Math.floor(level / 5) + 1;

        if (level >= 45) {
            tier = 10;
        }

        const coins = Math.floor(Math.random() * (5000 - 2000 + 1) + 2000) * tier;

        if (!result) {
            result = await new weeklySchema({ userId }).save();
        }

        const color = await getColor(guildId, userId);

        const embed = new EmbedBuilder()
            .setTitle('Weekly Reward')
            .setDescription(quote(`${coins.toLocaleString()} ${coinsEmoji} added to your balance`))
            .addFields({ name: 'Next Reward', value: `<t:${Math.ceil(midnight.getTime() / 1000)}:R>` })
            .setColor(color);

        await weeklySchema.updateOne(
            { userId },
            {
                last: weeks
            }
        );
        await economy.addCoins(guildId, userId, coins);

        await interaction.reply({ embeds: [embed] });
    }
};
