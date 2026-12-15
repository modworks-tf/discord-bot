const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const cooldownSchema = require('../../models/cooldown');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('removecooldown')
    .setDescription("Removes a member's cooldown on a command")
    .addStringOption(opt => opt.setName('command').setDescription('The name of the command').setRequired(true))
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const target = interaction.options.getUser('member') || interaction.user;
        const command = interaction.options.getString('command');

        if (target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        if (!interaction.client.commands.has(command)) {
            return await interaction.reply({ content: `${failed} Please input a valid command`, flags: MessageFlags.Ephemeral });
        }

        const result = await cooldownSchema.findOne({
            guildId: interaction.guildId,
            userId: target.id,
            name: command
        });

        if (!result?.cooldown) {
            return await interaction.reply({
                content: `${failed} There was an error while trying to find a cooldown for that command`,
                flags: MessageFlags.Ephemeral
            });
        }

        result.cooldown = 0;
        await result.save();
        await interaction.reply(
            target === interaction.user
                ? `${success} Cleared your cooldown for \`${command}\` command`
                : `${success} Cleared ${target.displayName}'s cooldown for \`${command}\` command`
        );
    }
};
