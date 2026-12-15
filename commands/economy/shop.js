const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const itemData = require('../../data/items');

const coinsEmoji = '<:coins:1109569162801582080>';
const farLeft = '<:far_left:1125085866365300877>';
const left = '<:left:1125085907121360928>';
const right = '<:right:1125085928755576872>';
const farRight = '<:far_right:1125085951325126766>';

const data = new SlashCommandBuilder().setName('shop').setDescription('Views the items in the shop');

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const selling = itemData
            .filter(item => item.price.buy > 0 && !item.required)
            .sort((a, b) => (a.price.buy > b.price.buy ? 1 : -1));

        const size = 5;
        const pages = Math.ceil(selling.length / size);
        const page = selling.slice(0, size);

        const embed = new EmbedBuilder()
            .setAuthor({ name: '🏪 Shop' })
            .setFooter({ text: `Page 1 of ${pages}` })
            .setColor('#242429');

        for (const item of page) {
            const { name, description, emoji, price } = item;

            embed.addFields({
                name: `${emoji} ${name} — ${price.buy.toLocaleString()} ${coinsEmoji}`,
                value: description
            });
        }

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('shop_far_left')
                .setEmoji(farLeft)
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true),
            new ButtonBuilder()
                .setCustomId('shop_left')
                .setEmoji(left)
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true),
            new ButtonBuilder().setCustomId('shop_right').setEmoji(right).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('shop_far_right').setEmoji(farRight).setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
