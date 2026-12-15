const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const bankrobSchema = require('../../models/bankrob');

const economy = require('../../util/economy');
const bank = require('../../util/bank');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('w')
    .setDescription('Withdraws all the coins from your bank')
    .addSubcommand(cmd => cmd.setName('all').setDescription('Withdraws all the coins from your bank'));

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const result = await bankrobSchema.findOne({ guildId, userId });

        if (result) {
            const now = Date.now();
            const then = new Date(result.updatedAt).getTime();

            if (now - then < 60000) {
                return await interaction.reply({
                    content: `${failed} You cannot withdraw at this time`,
                    flags: MessageFlags.Ephemeral
                });
            }
        }
        const balance = await bank.getAmount(guildId, userId);
        let amount = balance;

        if (!balance || balance <= 0) {
            return await interaction.reply({
                content: `${failed} You do not have any ${coinsEmoji} in your bank`,
                flags: MessageFlags.Ephemeral
            });
        }

        await bank.addAmount(guildId, userId, -amount);
        await economy.addCoins(guildId, userId, amount);

        await interaction.reply(`Withdrawed ${amount.toLocaleString()} ${coinsEmoji}`);
    }
};
