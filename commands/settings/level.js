const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const level = require('../../util/levels');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('level')
    .setDescription('Edits the level of a member')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Increases the level of a member')
            .addIntegerOption(opt =>
                opt.setName('levels').setDescription('The amount of levels').setMinValue(1).setRequired(true)
            )
            .addMentionableOption(opt =>
                opt.setName('member').setDescription('The member of choice').setRequired(false)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('set')
            .setDescription('Sets the level of a member')
            .addIntegerOption(opt =>
                opt.setName('level').setDescription('The level of choice').setMinValue(1).setRequired(true)
            )
            .addMentionableOption(opt =>
                opt.setName('member').setDescription('The member of choice').setRequired(false)
            )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Settings',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member') || interaction.member;
        const levels = interaction.options.getInteger('level') ?? interaction.options.getInteger('levels');

        if (!target?.user || target.user.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const guildId = interaction.guildId;
        const userId = target.id;

        let currentLevel = await level.getLevel(guildId, userId);
        const command = interaction.options.getSubcommand();

        try {
            if (command === 'add') {
                currentLevel += levels;
                await level.setLevel(currentLevel, { guildId, guild: interaction.guild, member: target });
            } else if (command === 'set') {
                currentLevel = levels;
                await level.setLevel(currentLevel, { guildId, guild: interaction.guild, member: target });
            }

            await interaction.reply(
                `${success} Set ${
                    target === interaction.member ? 'your' : `${target.displayName}'s`
                } level to ${currentLevel}`
            );
        } catch (error) {
            await interaction.reply(
                target === interaction.member
                    ? `${failed} There was an error while trying to edit your level`
                    : `${failed} There was an error while trying to edit ${target.displayName}\'s level`
            );
        }
    }
};
