const { EmbedBuilder, Colors, MessageFlags } = require('discord.js');

const appealSchema = require('../../models/banappeals');
const failed = '<:failed:1109558702740078654>';

module.exports = {
    id: 'deny',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const authorId = interaction.user.id;
        const message = interaction.message;

        const appealEmbed = EmbedBuilder.from(message.embeds[0]);
        const userId = appealEmbed.data.footer.text.split('ID: ')[1];

        const result = await appealSchema.findOne({ guildId, userId });

        result.reviewed = true;
        result.reviewerId = authorId;
        result.success = false;

        try {
            const user = await interaction.client.users.fetch(userId);
            await user.send(`${failed} Your appeal was denied`)

            appealEmbed.setColor(Colors.Red);
            appealEmbed.setFooter({ text: `Appeal denied by ${interaction.user.username}` });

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
