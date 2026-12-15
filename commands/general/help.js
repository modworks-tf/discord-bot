const ms = require('ms');
const { SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    StringSelectMenuBuilder,
    ButtonStyle,
    PermissionsBitField,
    PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const generalEmoji = '<a:social:1109565183237566464>';
const miscEmoji = '<a:dice:1109564573155074058>';
const customEmoji = '<a:custom:1109563143077756959>';
const economyEmoji = '<a:economy:1109564001857310852>';
const gamesEmoji = '<a:cherry:1109563628098703432>';
const musicEmoji = '<:vinyl:1109566958816473278>';
const moderationEmoji = '<a:core:1109563821833601185>';
const settingsEmoji = '<a:server:1109565306839507004>';
const utilEmoji = '<a:utility:1109563758784827525>';

const farLeft = '<:far_left:1125085866365300877>';
const left = '<:left:1125085907121360928>';
const right = '<:right:1125085928755576872>';
const farRight = '<:far_right:1125085951325126766>';

const data = new SlashCommandBuilder()
    .setName('help')
    .setDescription('Views all the commands')
    .addStringOption(opt =>
        opt
            .setName('command')
            .setDescription('The command you want to get information about')
            .setAutocomplete(true)
            .setRequired(false)
    );

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const commandName = interaction.options.getString('command')?.toLowerCase();

        if (!commandName) {
            const row = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder().setCustomId('help').setMinValues(1).setMaxValues(1).addOptions(
                    {
                        label: 'General',
                        value: 'general',
                        emoji: generalEmoji
                    },
                    {
                        label: 'Miscellaneous',
                        value: 'misc',
                        emoji: miscEmoji
                    },
                    {
                        label: 'Economy',
                        value: 'economy',
                        emoji: economyEmoji
                    },
                    {
                        label: 'Games',
                        value: 'games',
                        emoji: gamesEmoji
                    },
                    {
                        label: 'Music',
                        value: 'music',
                        emoji: musicEmoji
                    },
                    {
                        label: 'Customization',
                        value: 'custom',
                        emoji: customEmoji
                    }
                )
            );

            const row2 = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('help_far_left')
                    .setEmoji(farLeft)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId('help_left')
                    .setEmoji(left)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId('help_right')
                    .setEmoji(right)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true),
                new ButtonBuilder()
                    .setCustomId('help_far_right')
                    .setEmoji(farRight)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true)
            );

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Help Menu', iconURL: interaction.user.displayAvatarURL() })
                .setDescription('_Please select one of the categories in the dropdown menu_')
                .setColor('#242429');

            if (interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                row.components[0].addOptions(
                    {
                        label: 'Settings',
                        value: 'settings',
                        emoji: settingsEmoji
                    },
                    {
                        label: 'Utility',
                        value: 'util',
                        emoji: utilEmoji
                    }
                );
            }

            if (interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
                row.components[0].addOptions({
                    label: 'Moderation',
                    value: 'moderation',
                    emoji: moderationEmoji
                });
            }

            await interaction.reply({ embeds: [embed], components: [row, row2] });
        } else {
            const command = interaction.client.commands.get(commandName);

            if (!command) {
                return await interaction.reply({
                    content: `${failed} There was an error while trying to find that command`,
                    flags: MessageFlags.Ephemeral
                });
            }

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Help Menu', iconURL: interaction.client.user.displayAvatarURL() })
                .setTitle(`/${command.data.name}`)
                .setColor('#242429');

            if (command.data.description) {
                embed.setDescription(`\`\`\`${command.data.description}\`\`\``);
            }

            if (command.cooldown) {
                embed.addFields({ name: 'Cooldown', value: ms(ms(command.cooldown), { long: true }) });
            }

            const permissions = new PermissionsBitField(command.data.default_member_permissions);

            if (command.data.default_member_permissions) {
                if (!interaction.member.permissions.has(permissions)) {
                    return await interaction.reply({
                        content: `${failed} You do not have the required permissions to view this command`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                embed.addFields({
                    name: 'Required Permissions',
                    value: permissions
                        .toArray()
                        .map(p => `\`${p}\``)
                        .join(', ')
                });
            }

            if (command.tier) {
                embed.addFields({
                    name: 'Required Tier',
                    value: `Tier ${command.tier}`
                });
            }

            const options = command.data.options;
            const optionsText = [];
            let subOptionsText = [];
            let subcommand = false;

            for (let opt of options) {
                opt = options[options.indexOf(opt)].toJSON();

                if (opt.type === 1) {
                    subcommand = true;

                    if (opt.options[0]) {
                        for (const o of opt.options) {
                            if (o.required) {
                                subOptionsText.push(`<${o.name}>`);
                            } else {
                                subOptionsText.push(`[${o.name}]`);
                            }
                        }
                    }

                    optionsText.push(
                        `\`/${command.data.name} ${
                            opt.options[0] ? `${opt.name} ${subOptionsText.join(' ')}` : opt.name
                        }\``
                    );

                    subOptionsText = [];
                }

                if (!subcommand) {
                    if (opt.required) {
                        optionsText.push(`<${opt.name}>`);
                    } else {
                        optionsText.push(`[${opt.name}]`);
                    }
                }
            }

            if (options) {
                if (subcommand) {
                    embed.addFields({
                        name: 'Usage',
                        value: optionsText.join('\n')
                    });
                } else {
                    embed.addFields({
                        name: 'Usage',
                        value: `\`/${command.data.name} ${optionsText.join(' ')}\``
                    });
                }
            }

            embed.addFields({
                name: 'Additional Note',
                value: 'Arguments that are wrapped with `<>` are required \nArguments that are wrapped with `[]` are optional'
            });

            await interaction.reply({ embeds: [embed] });
        }
    }
};
