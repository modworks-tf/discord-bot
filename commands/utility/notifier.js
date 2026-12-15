const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const Parser = require('rss-parser');
const notifSchema = require('../../models/notifs');

const youtubeRSS = 'https://www.youtube.com/feeds/videos.xml?channel_id=';

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('notifier')
    .setDescription('Manages the mods in the server')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Adds a YouTube channel to the list')
            .addStringOption(opt => opt.setName('id').setDescription('The ID of the YouTube channel').setRequired(true))
            .addChannelOption(opt =>
                opt
                    .setName('channel')
                    .setDescription('The channel to send the notifications to')
                    .addChannelTypes(ChannelType.GuildText)
                    .setRequired(true)
            )
            .addBooleanOption(opt =>
                opt
                    .setName('ignore-latest')
                    .setDescription('Whether to ignore the latest video or not')
                    .setRequired(true)
            )
            .addRoleOption(opt =>
                opt.setName('role').setDescription('A role that will be pinged with new uploads').setRequired(false)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('remove')
            .setDescription('Removes a YouTube channel from the list')
            .addStringOption(opt =>
                opt
                    .setName('name')
                    .setDescription('The name of the YouTube channel')
                    .setAutocomplete(true)
                    .setRequired(true)
            )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const command = interaction.options.getSubcommand();

        if (command === 'add') {
            const parser = new Parser();

            const id = interaction.options.getString('id');
            const channel = interaction.options.getChannel('channel');
            const ignoreLatest = interaction.options.getBoolean('ignore-latest');
            const role = interaction.options.getRole('role');

            const result = await notifSchema.findOne({ id, guildId });

            if (result) {
                return await interaction.reply(`${failed} This YouTube channel is already in the list`);
            }

            let videoData;

            try {
                videoData = await parser.parseURL(youtubeRSS + id);

                if (!videoData) {
                    return await interaction.reply(`${failed} Please provide a valid YouTube channel ID`);
                }
            } catch (error) {
                return await interaction.reply(`${failed} There was an error while fetching the YouTube RSS feed`);
            }

            await notifSchema.create({
                id,
                name: videoData.title,
                guildId,
                channelId: channel.id,
                latest: ignoreLatest ? [videoData.items[0].id] : [],
                pingRoleId: role ? role.id : null
            });
            await interaction.reply(`${success} Added ${videoData.title} to the list`);
        } else if (command === 'remove') {
            const id = interaction.options.getString('name');
            const result = await notifSchema.findOne({ id, guildId });

            if (!result) {
                return await interaction.reply(`${failed} This YouTube channel is not in the list`);
            }

            await notifSchema.deleteOne({ id, guildId });
            await interaction.reply(`${success} Removed ${result.name} from the list`);
        }
    }
};
