const { ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';
const craftingBench = 'https://cdn.discordapp.com/emojis/955949059477209118.png';

module.exports = {
    id: 'craft',
    async execute(interaction) {
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this menu`, flags: MessageFlags.Ephemeral });
        }

        const value = interaction.values[0];
        const arr = message.components[0].components[0].options;

        const title = arr.find(c => c.value === value).label;
        const item = itemData.find(i => i.name === title);

        let reqItems = Object.keys(item.required);
        let reqAmounts = Object.values(item.required);

        let components = item.price.buy ? `${coinsEmoji} ${item.price.buy.toLocaleString()}\n` : '';

        for (let item of reqItems) {
            item = itemData.find(i => i.id === item);
            components += `${item.emoji} ${item.name} x${reqAmounts[reqItems.indexOf(item.id)]}\n`;
        }

        const embed = new EmbedBuilder()
            .setTitle(`${item.emoji} ${item.name}`)
            .setThumbnail(craftingBench)
            .addFields({ name: 'Yields', value: `${item.yields}` }, { name: 'Components', value: components })
            .setColor('#242429');

        const row = ActionRowBuilder.from(message.components[0]);
        const row2 = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('craft1').setLabel('Craft').setStyle(ButtonStyle.Success)
        );

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [row, row2] });
    }
};
