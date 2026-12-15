const { EmbedBuilder, MessageFlags } = require('discord.js');
const applySchema = require('../../models/apply');

const channelId = '792094533986287627';
const success = '<:success:1109558666295771228>';

module.exports = {
    id: 'apply',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const age = interaction.fields.getTextInputValue('age');
        const timezone = interaction.fields.getTextInputValue('timezone');
        const reason = interaction.fields.getTextInputValue('reason');
        const community = interaction.fields.getTextInputValue('community');
        const job = interaction.fields.getTextInputValue('job') || 'Unspecified';

        const embed = new EmbedBuilder()
            .setTitle('Moderator Application')
            .setThumbnail(interaction.user.displayAvatarURL())
            .setDescription(`Submitted by ${interaction.user}`)
            .addFields(
                {
                    name: 'Age',
                    value: age
                },
                {
                    name: 'What is your timezone?',
                    value: timezone
                },
                {
                    name: 'Why do you want to become a moderator?',
                    value: reason
                },
                {
                    name: 'How will you help the community?',
                    value: community
                },
                {
                    name: 'Do you have previous moderating experience?',
                    value: job
                }
            )
            .setColor('#242429');

        const channel = await interaction.client.channels.cache.get(channelId);
        channel.send({ embeds: [embed] });

        await interaction.deferReply();
        await interaction.editReply({ content: `${success} Application sent`, flags: MessageFlags.Ephemeral });

        const result = await applySchema.findOne({ guildId, userId });

        if (!result) {
            return await new applySchema({ guildId, userId }).save();
        }

        result.last = Date.now();
        await result.save();
    }
};
