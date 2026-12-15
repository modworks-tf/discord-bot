const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const items = require('../../util/items');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('sell')
    .setDescription('Sells items for coins')
    .addIntegerOption(opt =>
        opt.setName('amount').setDescription('The amount of items to sell').setMinValue(1).setRequired(true)
    )
    .addStringOption(opt =>
        opt.setName('item').setDescription('The item to sell').setAutocomplete(true).setRequired(true)
    );

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);
        const sell = interaction.options.getString('item').toLowerCase();

        const item = itemData.find(item => {
            return item.name.toLowerCase() === sell || item.id === sell;
        });

        if (!item || !item.price.sell) {
            return await interaction.reply({ content: `${failed} Please input a valid item name/id`, flags: MessageFlags.Ephemeral });
        }

        const amount = interaction.options.getInteger('amount');
        const price = item.price.sell * amount;

        if (!inventory[item.id]) {
            return await interaction.reply({ content: `${failed} You do not own this item`, flags: MessageFlags.Ephemeral });
        }

        if (amount > inventory[item.id]) {
            return await interaction.reply({ content: `${failed} You cannot sell more than you own`, flags: MessageFlags.Ephemeral });
        }

        try {
            await items.removeItems(guildId, userId, item.id, amount);
            await economy.addCoins(guildId, userId, price);

            await interaction.reply(`Sold ${amount} ${item.name} for ${price.toLocaleString()} ${coinsEmoji}`);
        } catch (error) {
            await interaction.reply({
                content: `${failed} An error occurred while trying to remove ${item.name} from your inventory`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
