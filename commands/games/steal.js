const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const cooldown = require('../../util/cooldown');
const items = require('../../util/items');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('steal')
    .setDescription('Take your chances at stealing coins from another member')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true));

module.exports = {
    data,
    category: 'Games',
    cooldown: '10m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const target = interaction.options.getUser('member');

        if (target === interaction.user || target.bot) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const tBalance = await economy.getCoins(guildId, target.id);

        if (tBalance < 1) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({
                content: `${failed} ${target.displayName} does not have any ${coinsEmoji}`,
                flags: MessageFlags.Ephemeral
            });
        }

        const inventory = await items.getItems(guildId, target.id);

        if (inventory['raccoon']) {
            await items.removeItems(guildId, target.id, 'raccoon', 1);

            return await interaction.reply(
                `${failed}🦝 ${target.displayName}'s raccoon bit your foot and they got away`
            );
        }

        const percent = Math.abs((Math.random() / (11 - Math.random())) * 100 + 1) / 100;

        if (Math.random() < 0.6) {
            const balance = await economy.getCoins(guildId, userId);

            if (inventory['bomb'] && balance > 0) {
                const loss = Math.floor(balance * percent);

                await economy.addCoins(guildId, userId, -loss);
                await economy.addCoins(guildId, target.id, loss);
                await items.removeItems(guildId, target.id, 'bomb', 1);

                return await interaction.reply(
                    `${failed}💣 ${
                        target.displayName
                    } had a bomb and blew up ${loss.toLocaleString()} ${coinsEmoji} from you`
                );
            }

            return await interaction.reply(`${failed} You failed to steal from ${target.displayName}`);
        }

        const coins = Math.floor(tBalance * percent);

        await economy.addCoins(guildId, target.id, -coins);
        await economy.addCoins(guildId, userId, coins);

        await interaction.reply(
            `${success} You stole ${coins.toLocaleString()} ${coinsEmoji} from ${target.displayName}`
        );
    }
};
