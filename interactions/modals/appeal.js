const { ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const appealSchema = require('../../models/banappeals');
const { guildId } = require('../../config');

const channelId = '792094533986287627';
const success = '<:success:1109558666295771228>';

module.exports = {
    id: 'appeal',
    async execute(interaction) {
        const userId = interaction.user.id;
        const unbanReason = interaction.fields.getTextInputValue('unbanreason');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('accept').setLabel('Accept').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('deny').setLabel('Deny').setStyle(ButtonStyle.Danger)
        );

        const embed = new EmbedBuilder()
            .setTitle('Ban appeal')
            .setThumbnail(interaction.user.displayAvatarURL())
            .setDescription(`Submitted by ${interaction.user}`)
            .addFields({ name: 'Why should you be unbanned?', value: unbanReason })
            .setFooter({ text: `ID: ${userId}`})
            .setColor('#242429');

        const channel = await interaction.client.channels.cache.get(channelId);
        channel.send({ embeds: [embed], components: [row] });

        await interaction.deferReply();
        await interaction.editReply({ content: `${success} Application sent`, flags: MessageFlags.Ephemeral });

        await new appealSchema({ guildId, userId, appeal: unbanReason }).save();
    }
};
