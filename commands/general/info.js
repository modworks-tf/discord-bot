const ms = require('ms');
const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const items = require('../../util/items');
const { getColor } = require('../../util/color');

const profileSchema = require('../../models/profile');
const messagesSchema = require('../../models/messages');
const warnSchema = require('../../models/warn');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('info')
    .setDescription('Gets information about various things')
    .addSubcommand(cmd =>
        cmd
            .setName('emoji')
            .setDescription('Shows information about an emoji')
            .addStringOption(opt =>
                opt
                    .setName('emoji')
                    .setDescription('The name of the emoji to get information about')
                    .setAutocomplete(true)
                    .setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('item')
            .setDescription('Shows information about an item')
            .addStringOption(opt =>
                opt
                    .setName('item')
                    .setDescription('The name of the item to get information about')
                    .setAutocomplete(true)
                    .setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('member')
            .setDescription('Views information about a member')
            .addMentionableOption(opt =>
                opt.setName('member').setDescription('The member of choice').setRequired(false)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('role')
            .setDescription('Shows information about a role')
            .addRoleOption(opt =>
                opt.setName('role').setDescription('The role to get information about').setRequired(true)
            )
    )
    .addSubcommand(cmd => cmd.setName('server').setDescription('Shows information about the server'));

module.exports = {
    data,
    category: 'General',
    cooldown: '10s',
    async execute(interaction) {
        const command = interaction.options.getSubcommand();

        if (command === 'member') {
            const target = interaction.options.getMentionable('member') || interaction.member;

            if (!target?.user || target.user.bot) {
                return await interaction.reply({
                    content: `${failed} Please mention a valid member`,
                    flags: MessageFlags.Ephemeral
                });
            }

            const guildId = interaction.guildId;
            const userId = target.id;

            const profile =
                (await profileSchema.findOne({ guildId, userId })) ||
                (await new profileSchema({ guildId, userId }).save());
            const messages = await messagesSchema.findOne({ guildId, userId });
            const warns = await warnSchema.findOne({ guildId, userId });

            const messagesAmount = messages?.amount || 0;
            const level = profile.level;
            const xp = profile.xp;
            let warnsAmount;

            if (warns) {
                warnsAmount = warns.warnings.length;
            }

            const color = await getColor(guildId, userId);
            const inventory = await items.getItems(guildId, userId);
            let worth = profile.coins + profile.bank.amount;

            if (Object.keys(inventory)) {
                for (const i in inventory) {
                    const item = itemData.find(el => {
                        return el.id === i;
                    });

                    if (!item?.price.sell) continue;

                    worth += item.price.sell * inventory[i];
                }
            }

            const embed = new EmbedBuilder()
                .setTitle(target.user.username)
                .setThumbnail(target.displayAvatarURL())
                .addFields(
                    {
                        name: 'Mention',
                        value: target.toString()
                    },
                    {
                        name: 'Member ID',
                        value: target.id
                    },
                    {
                        name: 'Date Joined',
                        value: `<t:${Math.ceil(new Date(target.joinedAt).getTime() / 1000)}:f>`
                    },
                    {
                        name: 'Date Created',
                        value: `<t:${Math.ceil(new Date(target.user.createdAt).getTime() / 1000)}:f>`
                    },
                    {
                        name: 'Messages Sent',
                        value: `${messagesAmount.toLocaleString()} message${messagesAmount > 1 ? 's' : ''}`
                    },
                    {
                        name: 'Level',
                        value: `${level} (${xp} XP)`,
                        inline: true
                    },
                    {
                        name: 'Net Worth',
                        value: `${worth.toLocaleString()} ${coinsEmoji}`,
                        inline: true
                    }
                )
                .setColor(color);

            if (warns) {
                embed.addFields({
                    name: 'Warnings received',
                    value: `${warnsAmount} warning${warnsAmount > 1 ? 's' : ''}`,
                    inline: true
                });
            }

            await interaction.reply({ embeds: [embed] });
        } else if (command === 'server') {
            const guild = interaction.guild;
            const boosts = guild.premiumSubscriptionCount;

            const staff = ['892304004170801215', '799791972151459840', '826409861725814804'];

            let staffSize = 0;

            await interaction.deferReply();
            await guild.members.fetch();

            for (const s of staff) {
                const role = guild.roles.cache.get(s);
                staffSize += role?.members.size || 0;
            }

            const invites = await guild.invites.fetch();
            const arr = [...invites];
            let visits = 0;

            for (const i of arr) {
                visits += i[1].uses;
            }

            const embed = new EmbedBuilder()
                .setTitle(guild.name)
                .setThumbnail(guild.iconURL())
                .addFields(
                    {
                        name: 'Owner',
                        value: `<@${guild.ownerId}>`,
                        inline: true
                    },
                    {
                        name: 'Creation Date',
                        value: `<t:${Math.ceil(new Date(guild.createdAt).getTime() / 1000)}:f>`,
                        inline: true
                    },
                    {
                        name: 'Staff Members',
                        value: staffSize.toString(),
                        inline: true
                    },
                    {
                        name: 'Members',
                        value: guild.memberCount.toLocaleString(),
                        inline: true
                    },
                    {
                        name: 'Total Visits',
                        value: `${visits.toLocaleString()} users`,
                        inline: true
                    },
                    {
                        name: 'Server Boosting',
                        value: `${boosts} boost${boosts > 1 ? 's' : ''} (lvl ${guild.premiumTier})`,
                        inline: true
                    }
                )
                .setColor('#242429');

            await interaction.editReply({ embeds: [embed] });
        } else if (command === 'role') {
            const roleObj = interaction.options.getRole('role');
            const role = interaction.guild.roles.cache.get(roleObj.id);

            await interaction.deferReply();
            await interaction.guild.members.fetch();

            const embed = new EmbedBuilder()
                .setTitle(role.name)
                .setThumbnail(role.iconURL())
                .addFields(
                    { name: 'Role ID', value: role.id },
                    { name: 'Date Created', value: `<t:${Math.ceil(new Date(role.createdAt).getTime() / 1000)}:f>` },
                    { name: 'Role Color', value: role.hexColor, inline: true },
                    {
                        name: 'Role Position',
                        value: `${role.position}/${interaction.guild.roles.cache.size}`,
                        inline: true
                    },
                    { name: 'Member Count', value: String(role.members.size), inline: true },
                    { name: 'Mentionable', value: role.mentionable ? 'Yes' : 'No', inline: true },
                    { name: 'Hoisted', value: role.hoist ? 'Yes' : 'No', inline: true },
                    { name: 'Linked', value: role.managed ? 'Yes' : 'No', inline: true },
                    { name: 'Role Permissions', value: role.permissions.toArray().join(', ') || 'None' }
                )
                .setColor(role.hexColor);

            await interaction.editReply({ embeds: [embed] });
        } else if (command === 'emoji') {
            const emojiId = interaction.options.getString('emoji');
            const emoji = interaction.client.emojis.cache.get(emojiId);

            if (!emoji) {
                return interaction.reply({ content: `${failed} Please provide a valid emoji name`, flags: MessageFlags.Ephemeral });
            }

            const embed = new EmbedBuilder()
                .setTitle(`${emoji} ${emoji.name}`)
                .addFields(
                    { name: 'Emoji ID', value: emojiId },
                    { name: 'Animated', value: emoji.animated ? 'Yes' : 'No' },
                    { name: 'Date Created', value: `<t:${Math.ceil(new Date(emoji.createdAt).getTime() / 1000)}:f>` }
                )
                .setColor('#242429');

            await interaction.reply({ embeds: [embed] });
        } else if (command === 'item') {
            const input = interaction.options.getString('item');

            const item = itemData.find(i => {
                return i.name.toLowerCase() === input.toLowerCase() || i.id === input;
            });

            if (!item) {
                return await interaction.reply({
                    content: `${failed} Please input a valid item name/id`,
                    flags: MessageFlags.Ephemeral
                });
            }

            const embed = new EmbedBuilder()
                .setTitle(`${item.emoji} ${item.name}`)
                .setDescription(`\`\`\`${item.description}\`\`\``)
                .setFooter({ text: `ID: ${item.id}` })
                .setColor('#242429');

            if (item.use) {
                embed.addFields({ name: 'Usable', value: item.use ? 'Yes' : 'No' });
            }

            if (item.duration) {
                embed.addFields({ name: 'Duration', value: ms(item.duration, { long: true }) });
            }

            if (item.quality) {
                embed.addFields({ name: 'Quality', value: item.quality });
            }

            if (item.chance) {
                const items = itemData.filter(i => i.type === item.type && i.chance);

                const weight = item.chance * 1000;
                const totalWeight = [].concat(...items.map(obj => Array(obj.chance * 1000).fill(obj))).length;
                const relative = ((weight / totalWeight) * 100).toFixed(2);

                embed.addFields({ name: 'Chance', value: `${relative}%` });
            }

            if (item.tier) {
                embed.addFields({ name: 'Requirement', value: `Tier ${item.tier}` });
            }

            if (item?.price.buy || item?.price.sell) {
                let text = '';

                if (item.price.buy) {
                    text += `Buy: ${item.price.buy.toLocaleString()} ${coinsEmoji}\n`;
                }
                if (item.price.sell) {
                    text += `Sell: ${item.price.sell.toLocaleString()} ${coinsEmoji}`;
                }
                embed.addFields({ name: 'Price', value: text });
            }

            await interaction.reply({ embeds: [embed] });
        }
    }
};
