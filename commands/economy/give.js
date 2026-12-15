const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('give')
    .setDescription('Gives an amount of coins to a member')
    .addUserOption(opt =>
        opt.setName('member').setDescription('The member who will receive the coins').setRequired(true)
    )
    .addIntegerOption(opt =>
        opt.setName('amount').setDescription('The amount of coins to give').setMinValue(1).setRequired(true)
    );

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const target = interaction.options.getUser('member');

        if (target === interaction.user || target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const balance = await economy.getCoins(guildId, userId);
        const amount = interaction.options.getInteger('amount');

        if (!balance || balance <= 0) {
            return await interaction.reply({
                content: `${failed} You either have null or a negative amount of ${coinsEmoji}`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (balance < amount) {
            return await interaction.reply({
                content: `${failed} You do not have enough ${coinsEmoji} for that`,
                flags: MessageFlags.Ephemeral
            });
        }

        await economy.addCoins(guildId, userId, -amount);
        await economy.addCoins(guildId, target.id, amount);

        await interaction.reply(`${success} Gave ${amount} ${coinsEmoji} to ${target}`);
    }
};
