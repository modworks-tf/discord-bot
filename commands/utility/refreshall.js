const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const profileSchema = require('../../models/profile');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('refreshall')
    .setDescription('Refreshes all the database documents to include the latest changes')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const guildId = interaction.guildId;

        await interaction.deferReply();

        try {
            let count = 0;

            for (const doc of await profileSchema.find({ guildId })) {
                const obj = doc.toObject();
                const keys = Object.keys(obj);

                await doc.deleteOne();

                const profile = await new profileSchema();

                for (key of keys) {
                    profile[key] = obj[key];
                }

                await profile.save();
                count++;
            }

            await interaction.editReply(`${success} Refreshed \`${count}\` database documents`);
        } catch (error) {
            await interaction.editReply(`${failed} An error occurred while trying to refresh all database documents`);
        }
    }
};
