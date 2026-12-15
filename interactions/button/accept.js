const { EmbedBuilder, Colors, MessageFlags } = require('discord.js');

const appealSchema = require('../../models/banappeals');
const success = '<:success:1109558666295771228>';
const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'accept',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const authorId = interaction.user.id;
        const message = interaction.message;

        const appealEmbed = EmbedBuilder.from(message.embeds[0]);
        const userId = appealEmbed.data.footer.text.split('ID: ')[1];

        const result = await appealSchema.findOne({ guildId, userId });

        result.reviewed = true;
        result.reviewerId = authorId;
        result.success = true;

        try {
            const user = await interaction.client.users.fetch(userId);

            await interaction.guild.members.unban(userId);
            await user.send(`${success} Your appeal was accepted, and you are now unbanned in ${interaction.guild.name}!`)

            appealEmbed.setColor(Colors.Green);
            appealEmbed.setFooter({ text: `Appeal accepted by ${interaction.user.username}` });

            await message.edit({ embeds: [appealEmbed], components: [] });
            await interaction.deferUpdate();

            await result.save();

        } catch (error) {
            return await interaction.reply({
                content: `${failed} An error occured while trying to accept the ban appeal`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
