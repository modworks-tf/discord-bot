const { MessageFlags } = require('discord.js');
const itemData = require('../../data/items');
const economy = require('../../util/economy');
const items = require('../../util/items');
const levels = require('../../util/levels');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

module.exports = {
    id: 'craft1',
    async execute(interaction) {
        const userId = interaction.user.id;
        const guildId = interaction.guildId;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
        }

        const title = message.embeds[0].title.split(' ')[1];
        const item = itemData.find(i => i.name === title);

        const tier = Math.floor((await levels.getLevel(guildId, userId)) / 5) + 1;

        if (tier < item.tier) {
            return await interaction.reply({
                content: `${failed} You must be tier ${item.tier} to craft that item`,
                flags: MessageFlags.Ephemeral
            });
        }

        const reqItems = Object.keys(item.required);
        const reqAmounts = Object.values(item.required);

        let balance = await economy.getCoins(guildId, userId);
        const inventory = await items.getItems(guildId, userId);

        let craftable = 0;
        let canCraft = true;

        while (canCraft) {
            balance -= item.price.buy;

            if (balance < 0) {
                canCraft = false;
                break;
            }

            for (let i = 0; i < reqItems.length; i++) {
                const reqItem = reqItems[i];
                const reqAmount = reqAmounts[i];

                inventory[reqItem] = (inventory[reqItem] || 0) - reqAmount;

                if (inventory[reqItem] < 0) {
                    canCraft = false;
                    break;
                }
            }

            if (canCraft) craftable++;
        }

        if (!craftable) {
            return await interaction.reply({
                content: `${failed} You do not have the required items to craft this item`,
                flags: MessageFlags.Ephemeral
            });
        }

        await economy.addCoins(guildId, userId, -item.price.buy);

        for (let i = 0; i < reqItems.length; i++) {
            const reqItem = reqItems[i];
            const reqAmount = reqAmounts[i];

            await items.removeItems(guildId, userId, reqItem, reqAmount);
        }

        await items.addItems(guildId, userId, item.id, item.yields);
        await interaction.reply(`${success} Crafted ${item.yields} ${item.name}`);
    }
};
