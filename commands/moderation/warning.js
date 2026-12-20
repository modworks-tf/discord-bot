const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const warnSchema = require('../../models/warn');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('warning')
    .setDescription('Manages the warnings of a user')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Warns a member')
            .addMentionableOption(opt =>
                opt.setName('member').setDescription('The member you want to warn').setRequired(true)
            )
            .addStringOption(opt =>
                opt
                    .setName('reason')
                    .setDescription('The reason for warning this member')
                    .setMaxLength(512)
                    .setRequired(false)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('list')
            .setDescription('Lists the warnings of a member')
            .addMentionableOption(opt =>
                opt.setName('member').setDescription('The member you want list the warnings for').setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('remove')
            .setDescription('Removes a warning for a member')
            .addMentionableOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true))
            .addIntegerOption(opt =>
                opt.setName('case').setDescription('The number of the warning you want to delete').setRequired(true)
            )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const target = interaction.options.getMentionable('member');

        if (!target?.user || target.user.bot) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member`,
                flags: MessageFlags.Ephemeral
            });
        }

        const guildId = interaction.guildId;
        const userId = target.id;

        const result = await warnSchema.findOne({
            guildId,
            userId
        });

        const command = interaction.options.getSubcommand();

        if (command === 'add') {
            if (interaction.member.roles.highest.position <= target.roles.highest.position) {
                return await interaction.reply({ content: `${failed} You cannot warn this member`, flags: MessageFlags.Ephemeral });
            }

            let time = 1;
            const author = interaction.user.id;

            if (result) {
                time = Math.max(0, ...result.warnings.map(w => w.time)) + 1;
            }

            const now = Date.now();
            const reason = interaction.options.getString('reason') || 'Unspecified';

            const warning = {
                timestamp: now,
                time,
                author,
                reason
            };

            try {
                await warnSchema.findOneAndUpdate(
                    {
                        guildId,
                        userId
                    },
                    {
                        guildId,
                        userId,
                        $push: {
                            warnings: warning
                        }
                    },
                    {
                        upsert: true
                    }
                );

                interaction.client.emit('guildMemberWarn', target, warning);
                await interaction.reply(`${success} Warned ${target.user.username}`);
            } catch (error) {
                await interaction.reply({
                    content: `${failed} There was an error while trying to warn ${target.user.username}`,
                    flags: MessageFlags.Ephemeral
                });
            }
        } else if (command === 'remove') {
            if (interaction.member.roles.highest.position <= target.roles.highest.position) {
                return await interaction.reply({
                    content: `${failed} You cannot edit this member's warnings`,
                    flags: MessageFlags.Ephemeral
                });
            }

            if (!result) {
                return await interaction.reply({ content: `${failed} This user has no warnings`, flags: MessageFlags.Ephemeral });
            }

            const warningId = interaction.options.getInteger('case');

            try {
                const obj = result.toObject();
                const index = obj.warnings.findIndex(w => w.time === warningId);

                if (index === -1) {
                    return await interaction.reply({
                        content: `${failed} This user has no warning with that case number`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const warning = obj.warnings[index];
                obj.warnings.splice(index, 1);
                await warnSchema.updateOne({ guildId, userId }, { $set: { warnings: obj.warnings } });

                interaction.client.emit('guildMemberWarnRemove', target, warning);
                await interaction.reply(`${success} Removed ${target.user.username}'s warning (Case #${warningId})`);
            } catch (error) {
                await interaction.reply(
                    `${failed} An error occured while trying to remove a warning of ${target.user.username}`
                );
            }
        } else {
            if (!result) {
                return await interaction.reply({ content: `${failed} This user has no warnings`, flags: MessageFlags.Ephemeral });
            }

            const embed = new EmbedBuilder()
                .setTitle(target.user.username)
                .setThumbnail(target.user.displayAvatarURL())
                .setTimestamp()
                .setColor('#FF434F');

            for (const warning of result.warnings) {
                const { timestamp, time, author, reason } = warning;

                const member = await interaction.guild.members.cache.get(author);

                embed.addFields({
                    name: `Case #${time}`,
                    value: `Author: ${member?.user.username ?? `<@${author}>`}\nReason: ${reason}\nDate: ${new Date(
                        timestamp
                    ).toLocaleDateString()}`
                });
            }

            await interaction.reply({ embeds: [embed] });
        }
    }
};
