const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kicks a member')
    .addMentionableOption(opt => opt.setName('member').setDescription('The member you want to kick').setRequired(true))
    .addStringOption(opt =>
        opt.setName('reason').setDescription('The reason for kicking this member').setMaxLength(512).setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member');

        if (!target?.user || target === interaction.member) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member to kick`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!target.kickable || interaction.member.roles.highest.position <= target.roles.highest.position) {
            return await interaction.reply({ content: `${failed} You cannot kick this member`, flags: MessageFlags.Ephemeral });
        }

        const reason = interaction.options.getString('reason') || 'Unspecified';

        try {
            await target.kick(reason);
            interaction.client.emit('guildMemberKicked', target, reason);

            await interaction.reply(`${success} Kicked ${target.user.username}`);
        } catch (error) {
            await interaction.reply({
                content: `${failed} There was an error while trying to kick ${target.user.username}`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
