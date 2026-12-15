const { ActionRowBuilder, EmbedBuilder, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'help',
    async execute(interaction) {
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this menu`, flags: MessageFlags.Ephemeral });
        }

        const cmds = {
            general: interaction.client.commands.filter(cmd => cmd.category === 'General'),
            misc: interaction.client.commands.filter(cmd => cmd.category === 'Miscellaneous'),
            economy: interaction.client.commands.filter(cmd => cmd.category === 'Economy'),
            games: interaction.client.commands.filter(cmd => cmd.category === 'Games'),
            music: interaction.client.commands.filter(cmd => cmd.category === 'Music'),
            custom: interaction.client.commands.filter(cmd => cmd.category === 'Customization'),
            moderation: interaction.client.commands.filter(cmd => cmd.category === 'Moderation'),
            settings: interaction.client.commands.filter(cmd => cmd.category === 'Settings'),
            util: interaction.client.commands.filter(cmd => cmd.category === 'Utility')
        };

        const value = interaction.values[0];
        let commands = Object.values(Object.fromEntries(cmds[value]));

        const arr = message.components[0].components[0].options;
        const title = arr.find(c => c.value === value).label;
        const emoji = arr.find(c => c.value === value).emoji;

        const size = 8;
        const pages = Math.ceil(commands.length / size);

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Help Menu', iconURL: interaction.user.displayAvatarURL() })
            .setTitle(`${emoji.animated ? `<a:${emoji.name}:${emoji.id}>` : `<:${emoji.name}:${emoji.id}>`} ${title}`)
            .setFooter({ text: `Page 1 of ${pages}` })
            .setColor('#242429');

        if (commands.length > size) {
            commands = commands.slice(0, size);
        }

        for (let c = 0; c < commands.length; c++) {
            embed.addFields({ name: commands[c].data.name, value: commands[c].data.description });
        }

        const actionRows = message.components;
        const row2 = ActionRowBuilder.from(actionRows[1]);

        row2.components[0].setDisabled(true);
        row2.components[1].setDisabled(true);

        if (pages > 1) {
            row2.components[2].setDisabled(false);
            row2.components[3].setDisabled(false);
        } else {
            row2.components[2].setDisabled(true);
            row2.components[3].setDisabled(true);
        }

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [actionRows[0], row2] });
    }
};
