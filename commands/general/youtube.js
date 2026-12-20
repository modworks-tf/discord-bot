const axios = require('axios').default;
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { youtubeApiKey } = require('../../config');

const snippet =
    `https://www.googleapis.com/youtube/v3/channels?part=snippet&id=UCCUhzZi2zQs0cIAcegEDX3g&key=${youtubeApiKey}`;
const statistics =
    `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=UCCUhzZi2zQs0cIAcegEDX3g&key=${youtubeApiKey}`;

const data = new SlashCommandBuilder().setName('youtube').setDescription("Statistics for iMicro's YouTube channel");

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const { data: details } = await axios.get(snippet);
        const { data: stats } = await axios.get(statistics);

        const id = details.items[0].id;
        const title = details.items[0].snippet.title;
        const description = details.items[0].snippet.description;
        const pfp = details.items[0].snippet.thumbnails.default.url;

        const subscribers = Number(stats.items[0].statistics.subscriberCount);
        const views = Number(stats.items[0].statistics.viewCount);

        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(description.trim() || null)
            .setURL(`https://www.youtube.com/channel/${id}`)
            .setThumbnail(pfp)
            .addFields(
                {
                    name: '👥 Subscribers',
                    value: subscribers.toLocaleString(),
                    inline: true
                },
                {
                    name: '👁 Views',
                    value: views.toLocaleString(),
                    inline: true
                }
            )
            .setTimestamp()
            .setColor('#FF434F');

        await interaction.reply({ embeds: [embed] });
    }
};
