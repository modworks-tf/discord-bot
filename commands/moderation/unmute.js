const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const serverlog = '828638896223944704';

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Unmutes a member')
    .addMentionableOption(opt => opt.setName('member').setDescription('The member to unmute').setRequired(true))
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member');

        if (!target?.user) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member to unmute`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!target.manageable || interaction.member.roles.highest.position <= target.roles.highest.position) {
            return await interaction.reply({ content: `${failed} You cannot unmute this member`, flags: MessageFlags.Ephemeral });
        }

        if (!target.isCommunicationDisabled()) {
            return await interaction.reply({
                content: `${failed} That member is currently not muted`,
                flags: MessageFlags.Ephemeral
            });
        }

        try {
            await target.timeout(null);

            const channel = await interaction.guild.channels.cache.get(serverlog);

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Member Unmuted', iconURL: target.user.displayAvatarURL() })
                .setThumbnail(target.user.displayAvatarURL())
                .setDescription(`${target} ${target.user.username}`)
                .setFooter({ text: `ID: ${target.id}` })
                .setTimestamp()
                .setColor('#00E09D');

            channel?.send({ embeds: [embed] });
            await interaction.reply(`${success} Unmuted ${target.user.username}`);
        } catch {
            await interaction.reply({
                content: `${failed} There was an error while trying to unmute ${target.user.username}`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
