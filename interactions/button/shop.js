const { ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

module.exports = {
    id: 'shop',
    async execute(interaction) {
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
        }

        const customId = interaction.customId.split(`${this.id}_`)[1];
        let number = message.embeds[0].footer.text.split(' ')[1];

        const selling = itemData
            .filter(item => item.price.buy > 0 && !item.required)
            .sort((a, b) => (a.price.buy > b.price.buy ? 1 : -1));

        const size = 5;
        const pages = Math.ceil(selling.length / size);

        if (customId === 'far_left') number = 1;
        if (customId === 'left') number--;
        if (customId === 'right') number++;
        if (customId === 'far_right') number = pages;

        const page = selling.slice(size * number - size, size * number);

        const embed = EmbedBuilder.from(message.embeds[0]);
        embed.setFields([]);
        embed.setFooter({ text: `Page ${number} of ${pages}` });

        for (const item of page) {
            const { name, description, emoji, price } = item;

            embed.addFields({
                name: `${emoji} ${name} — ${price.buy.toLocaleString()} ${coinsEmoji}`,
                value: description
            });
        }

        const row = ActionRowBuilder.from(message.components[0]);

        if (number === 1) {
            row.components[0].setDisabled(true);
            row.components[1].setDisabled(true);
        } else {
            row.components[0].setDisabled(false);
            row.components[1].setDisabled(false);
        }

        if (number === pages) {
            row.components[2].setDisabled(true);
            row.components[3].setDisabled(true);
        } else {
            row.components[2].setDisabled(false);
            row.components[3].setDisabled(false);
        }

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [row] });
    }
};
