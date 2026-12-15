const { ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const interactionSchema = require('../../models/interactions');

const itemData = require('../../data/items');
const inventory = require('../../util/items');

const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'inventory',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
        }

        const commandInteraction = await interactionSchema.findOne({ _id: message.interaction.id });

        const items = await inventory.getItems(guildId, commandInteraction.targetId);
        const itemsArr = Object.keys(items).sort();

        const customId = interaction.customId.split(`${this.id}_`)[1];
        let number = message.embeds[0].footer.text.split(' ')[1];

        const size = 5;
        const pages = Math.ceil(itemsArr.length / size);

        if (customId === 'far_left') number = 1;
        if (customId === 'left') number--;
        if (customId === 'right') number++;
        if (customId === 'far_right') number = pages;

        const page = itemsArr.slice(size * number - size, size * number);

        const embed = EmbedBuilder.from(message.embeds[0]);
        embed.setFields([]);
        embed.setFooter({ text: `Page ${number} of ${pages}` });

        for (const item of page) {
            const el = itemData.find(i => {
                return i.id === item;
            });

            const { name, id, emoji, type } = el;
            embed.addFields({ name: `${emoji} ${name} — ${items[item]}`, value: `*ID* \`${id}\` — ${type}` });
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
