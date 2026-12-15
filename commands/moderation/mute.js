const ms = require('ms');
const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Mutes a member')
    .addMentionableOption(opt => opt.setName('member').setDescription('The member you want to mute').setRequired(true))
    .addStringOption(opt =>
        opt.setName('duration').setDescription('How long the member should be muted (1m-27d)').setRequired(true)
    )
    .addStringOption(opt =>
        opt.setName('reason').setDescription('The reason for muting this member').setMaxLength(512).setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member');

        if (!target?.user || target === interaction.member || interaction.user.bot) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member to mute`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!target.manageable || interaction.member.roles.highest.position <= target.roles.highest.position) {
            return await interaction.reply({ content: `${failed} You cannot mute this member`, flags: MessageFlags.Ephemeral });
        }

        if (target.isCommunicationDisabled()) {
            return await interaction.reply({ content: `${failed} That member is currently muted`, flags: MessageFlags.Ephemeral });
        }

        const duration = ms(interaction.options.getString('duration'));

        if (!duration || duration < 60000 || duration > 2332800000) {
            return await interaction.reply({
                content: `${failed} Please input a duration from 1m to 27d`,
                flags: MessageFlags.Ephemeral
            });
        }

        const reason = interaction.options.getString('reason') || 'Unspecified';

        try {
            await target.timeout(duration, reason);
            await interaction.client.emit('mute', target, duration, reason);

            await interaction.reply(
                `${success} ${target.user.username} has been set on timeout for ${ms(duration, { long: true })}`
            );
        } catch (error) {
            await interaction.reply({
                content: `${failed} There was an error while trying to mute ${target.user.username}`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
