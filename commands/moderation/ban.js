const { SlashCommandBuilder, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Bans a member')
    .addMentionableOption(opt => opt.setName('member').setDescription('The member you want to ban').setRequired(true))
    .addStringOption(opt =>
        opt.setName('reason').setDescription('The reason for banning this member').setMaxLength(512).setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member');

        if (!target?.user || target === interaction.member) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member to ban`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!target.bannable || interaction.member.roles.highest.position <= target.roles.highest.position) {
            return await interaction.reply({ content: `${failed} You cannot ban this member`, flags: MessageFlags.Ephemeral });
        }

        const reason = interaction.options.getString('reason') || 'Unspecified';

        try { 
            const appealEmbed = new EmbedBuilder()
                .setTitle(`You have been banned!`)
                .setDescription(`You are now permanently banned from ${interaction.guild.name}.\nThe reason for this ban is: ${reason}\n\nIf you want to appeal the ban, you can submit a form by pressing the button below.`)
                .setFooter({ text: 'Note: Unserious appeals will be denied.', iconURL: interaction.guild.iconURL() })
                .setColor('#242429');

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('appeal').setLabel('Appeal ban').setStyle(ButtonStyle.Primary)
            );

            await target.send({ embeds: [appealEmbed], components: [row] }).catch(() => {}); // Members with closed DMs
            await target.ban({ reason, deleteMessageSeconds: 86400 });

            await interaction.reply(`${success} Banned ${target.user.username}`);
        } catch (error) {
            await interaction.reply({
                content: `${failed} There was an error while trying to ban ${target.user.username}`,
                flags: MessageFlags.Ephemeral
            });
        }
    }
};
