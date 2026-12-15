const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const items = require('../../util/items');
const levels = require('../../util/levels');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('buy')
    .setDescription('Buys items from the shop')
    .addIntegerOption(opt =>
        opt.setName('amount').setDescription('The amount of items to buy').setMinValue(1).setRequired(true)
    )
    .addStringOption(opt =>
        opt.setName('item').setDescription('The item to buy').setAutocomplete(true).setRequired(true)
    );

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const buy = interaction.options.getString('item').toLowerCase();

        const el = itemData.filter(item => {
            return item.price.buy > 0 && !item?.required;
        });

        const item = el.find(item => {
            return item.name.toLowerCase() === buy || item.id === buy;
        });

        if (!item) {
            return await interaction.reply({ content: `${failed} Please input a valid item name/id`, flags: MessageFlags.Ephemeral });
        }

        const inventory = await items.getItems(guildId, userId);

        const level = await levels.getLevel(guildId, userId);
        const tier = Math.floor(level / 5) + 1;

        const balance = await economy.getCoins(guildId, userId);
        const amount = interaction.options.getInteger('amount');
        const price = item.price.buy * amount;

        const stock = inventory[item.id] ? inventory[item.id] : 0;

        if (item.max && stock + amount > item.max) {
            return await interaction.reply({
                content: `${failed} You cannot buy anymore of that item`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (tier < item.tier) {
            return await interaction.reply({
                content: `${failed} You must be tier ${item.tier} to purchase that item`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (balance < price) {
            return await interaction.reply({ content: `${failed} You cannot afford this purchase`, flags: MessageFlags.Ephemeral });
        }

        if (item.required) {
            const requiredItems = Object.keys(item.required);
            const requiredAmounts = Object.values(item.required);

            for (let i = 0; i < requiredItems.length; i++) {
                const requiredItem = requiredItems[i];
                const requiredAmount = requiredAmounts[i];

                if (!inventory[requiredItem] || inventory[requiredItem] < requiredAmount) {
                    const requiredMessage = requiredItems.map((m_item, i) => {
                        const itemName = itemData.find(el => el.id === m_item).name;
                        return `${requiredAmounts[i]} ${itemName}${requiredAmounts[i] > 1 ? 's' : ''}`;
                    });

                    return await interaction.reply({
                        content: `${failed} You need ${requiredMessage.join(', ')} to buy ${item.name}`,
                        flags: MessageFlags.Ephemeral
                    });
                }
            }

            for (let i = 0; i < requiredItems.length; i++) {
                const requiredItem = requiredItems[i];
                const requiredAmount = requiredAmounts[i];

                await items.removeItems(guildId, userId, requiredItem, requiredAmount);
            }
        }

        try {
            await items.addItems(guildId, userId, item.id, amount);
            await economy.addCoins(guildId, userId, -price);

            await interaction.reply(`Bought ${amount} ${item.name} for ${price.toLocaleString()} ${coinsEmoji}`);
        } catch (error) {
            await interaction.reply({
                content: `${failed} An error occurred while trying to append ${item.name} to your inventory`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
