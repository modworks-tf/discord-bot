const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const economy = require('../../util/economy');

const sleep = ms => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('flip')
    .setDescription('Gambles with a 50% chance of winning or losing your bet')
    .addIntegerOption(opt =>
        opt
            .setName('bet')
            .setDescription('The amount of coins to bet')
            .setMinValue(1)
            .setMaxValue(10000)
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'Games',
    gambling: true,
    cooldown: '1m',
    tier: 2,
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const amount = interaction.options.getInteger('bet');
        const balance = await economy.getCoins(guildId, userId);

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

        await interaction.reply('Flipping coin...');
        await sleep(3000);

        if (Math.random() > 0.5) {
            await economy.addCoins(guildId, userId, amount);

            const embed = new EmbedBuilder()
                .setAuthor({
                    name: '✅ Success',
                    iconURL: interaction.user.displayAvatarURL()
                })
                .setDescription(`You won ${amount.toLocaleString()} ${coinsEmoji}`)
                .setColor('#00E09D');

            await interaction.editReply({ content: '', embeds: [embed] });
        } else {
            await economy.addCoins(guildId, userId, -amount);

            const embed = new EmbedBuilder()
                .setAuthor({
                    name: '❌ Failed',
                    iconURL: interaction.user.displayAvatarURL()
                })
                .setDescription(`You lost ${amount.toLocaleString()} ${coinsEmoji}`)
                .setColor('#FF434F');

            await interaction.editReply({ content: '', embeds: [embed] });
        }
    }
};
