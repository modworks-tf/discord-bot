const { EmbedBuilder, ActionRowBuilder, MessageFlags } = require('discord.js');

const giveawaySchema = require('../../models/giveaways');
const profileSchema = require('../../models/profile');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

module.exports = {
    id: 'enter',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const channelId = interaction.channelId;
        const userId = interaction.user.id;
        const username = interaction.user.username;

        const message = interaction.message;
        const profileResult = await profileSchema.findOne({ guildId, userId }); // Beklager. - Ikke noe problem, sjef :D

        const result = await giveawaySchema.findOne({ messageId: message.id, channelId, guildId });
        const obj = result.toObject();

        if (obj.ended) {
            return await interaction.reply({
                content: `${failed} This giveaway has ended`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!profileResult || profileResult.level < obj.minLevel) {
            return await interaction.reply({
                content: `${failed} You need to be level ${obj.minLevel} or higher in order to join giveaways`,
                flags: MessageFlags.Ephemeral
            });
        }

        const i = obj.entries.findIndex(entrant => entrant.includes(userId));

        if (i === -1) {
            obj.entries.push([userId, username]);
        } else {
            obj.entries.splice(i, 1);
        }

        await interaction.deferUpdate();
        await giveawaySchema.updateOne(
            { messageId: message.id, channelId, guildId },
            { $set: { entries: obj.entries } }
        );

        const usernames = obj.entries.map(entrant => entrant[1]);

        const description = `Press the button to participate!\n\nDrawing: <t:${Math.ceil(
            obj.endAt / 1000
        )}:R>\nTotal entries: [${obj.entries.length}](${message.url} "Participants\n\n${usernames.join(', ')}")`;

        const row = ActionRowBuilder.from(message.components[0]);
        const embed = EmbedBuilder.from(message.embeds[0]);

        embed.setDescription(description);

        await interaction.editReply({ embeds: [embed], components: [row] });

        if (i === -1) {
            await interaction.followUp({
                content: `${success} You have joined the giveaway. Good luck!\nClick the button again if you wish to leave the giveaway.`,
                flags: MessageFlags.Ephemeral
            });
        } else {
            await interaction.followUp({ content: `${success} You have left the giveaway`, flags: MessageFlags.Ephemeral });
        }
    }
};
