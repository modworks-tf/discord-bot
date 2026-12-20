const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const itemData = require('../../data/items');
const economy = require('../../util/economy');
const items = require('../../util/items');

const craftingBench = 'https://cdn.discordapp.com/emojis/955949059477209118.png';

const data = new SlashCommandBuilder().setName('craft').setDescription('Craft items from your inventory');

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const crafts = itemData.filter(item => {
            return item.required;
        });

        const embed = new EmbedBuilder()
            .setTitle('Crafting Bench')
            .setDescription('_Please select one of the items in the dropdown menu_')
            .setThumbnail(craftingBench)
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('craft').setMinValues(1).setMaxValues(1)
        );

        const startBalance = await economy.getCoins(guildId, userId);
        const startInventory = await items.getItems(guildId, userId);

        for (const item of crafts) {
            let balance = startBalance;
            const inventory = { ...startInventory };
            const reqItems = Object.keys(item.required);
            const reqAmounts = Object.values(item.required);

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

            row.components[0].addOptions({
                label: item.name,
                value: item.id,
                description: `Craftable: ${craftable}`,
                emoji: item.emoji
            });
        }

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
