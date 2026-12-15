const { ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'help',
    async execute(interaction) {
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
        }

        const category = message.embeds[0].title.split(' ')[1];
        const cmdData = interaction.client.commands.filter(cmd => cmd.category === category);
        let commands = Object.values(Object.fromEntries(cmdData));

        const customId = interaction.customId.split(`${this.id}_`)[1];
        let number = message.embeds[0].footer.text.split(' ')[1];

        const size = 8;
        const pages = Math.ceil(commands.length / size);

        if (customId === 'far_left') number = 1;
        if (customId === 'left') number--;
        if (customId === 'right') number++;
        if (customId === 'far_right') number = pages;

        commands = commands.slice(size * number - size, size * number);

        const embed = EmbedBuilder.from(message.embeds[0]);

        embed.setFields([]);
        embed.setFooter({ text: `Page ${number} of ${pages}` });

        for (let c = 0; c < commands.length; c++) {
            embed.addFields({ name: commands[c].data.name, value: commands[c].data.description });
        }

        const actionRows = message.components;
        const row2 = ActionRowBuilder.from(actionRows[1]);

        if (number === 1) {
            row2.components[0].setDisabled(true);
            row2.components[1].setDisabled(true);
        } else {
            row2.components[0].setDisabled(false);
            row2.components[1].setDisabled(false);
        }

        if (number === pages) {
            row2.components[2].setDisabled(true);
            row2.components[3].setDisabled(true);
        } else {
            row2.components[2].setDisabled(false);
            row2.components[3].setDisabled(false);
        }

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [actionRows[0], row2] });
    }
};
