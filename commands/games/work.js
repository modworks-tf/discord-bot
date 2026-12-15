const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const work = require('../../data/work');

const { getColor } = require('../../util/color');
const items = require('../../util/items');

const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder().setName('work').setDescription('Work for a chance of getting some coins');

module.exports = {
    data,
    category: 'Games',
    cooldown: '5m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        let opts = [...work];

        if (!inventory['worker']) {
            opts = [...opts].filter(w => {
                return !w.limited;
            });
        }

        const jobs = [];

        for (let i = 0; i < 4; i++) {
            const arr = opts.filter(obj => !jobs.includes(obj));
            const item = arr[Math.floor(Math.random() * arr.length)];

            jobs.push(item);
        }

        const color = await getColor(guildId, userId);

        const embed = new EmbedBuilder()
            .setAuthor({ name: interaction.user.displayName, iconURL: interaction.user.displayAvatarURL() })
            .setTitle('Jobs')
            .setDescription('React to one of the jobs')
            .setColor(color);

        for (const job of jobs) {
            if (jobs.indexOf(job) % 2 === 0 && jobs.indexOf(job) !== 0) {
                embed.addFields({ name: '\u200B', value: '\u200B' });
            }

            embed.addFields({
                name: `${job.name} ${job.emoji}`,
                value: `Reward: ${job.reward.toLocaleString()} ${coinsEmoji} \nSuccess rate: ${job.rate * 100}%`,
                inline: true
            });
        }

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder().setCustomId('work').setPlaceholder('Select a job...')
        );

        for (const job of jobs) {
            row.components[0].addOptions({ label: job.name, value: job.name, emoji: job.emoji });
        }

        await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });
    }
};
