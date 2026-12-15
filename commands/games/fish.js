const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder().setName('fish').setDescription('Fishes in hopes of getting something good');

module.exports = {
    data,
    category: 'Games',
    cooldown: '1m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['fishingrod']) {
            return await interaction.reply({ content: `${failed} You do not have a fishing rod`, flags: MessageFlags.Ephemeral });
        }

        let fish = itemData.filter(item => item.type === 'Sea Creature');

        if (!inventory['deepseapass']) {
            fish = [...fish].filter(f => !f.limited);
        }

        const weight = [].concat(...fish.map(obj => Array(obj.chance * 1000).fill(obj)));
        const pick = weight[Math.floor(Math.random() * weight.length)];

        await items.addItems(guildId, userId, pick.id, 1);
        await interaction.reply(`${success} You found 1 ${pick.emoji} ${pick.name}`);
    }
};
