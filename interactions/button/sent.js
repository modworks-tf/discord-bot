const { EmbedBuilder, Colors } = require('discord.js');

module.exports = {
    id: 'sent',
    async execute(interaction) {
        const user = interaction.user;
        const message = interaction.message;
        const sendEmbed = EmbedBuilder.from(message.embeds[0]);

        sendEmbed.setFooter({ text: `Marked as sent by ${user.username}` });
        sendEmbed.setColor(Colors.Green);

        await message.edit({ embeds: [sendEmbed], components: [] });
        await interaction.deferUpdate();
    }
};
