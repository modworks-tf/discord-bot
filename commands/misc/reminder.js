const { SlashCommandBuilder, EmbedBuilder, DataResolver, MessageFlags } = require('discord.js');

const { getColor } = require('../../util/color');
const remindSchema = require('../../models/remind');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('reminder')
    .setDescription('Manages your reminders')
    .addSubcommand(cmd => cmd.setName('list').setDescription('Lists your active reminders'))
    .addSubcommand(cmd =>
        cmd
            .setName('new')
            .setDescription('Creates a new reminder')
            .addStringOption(opt =>
                opt.setName('date').setDescription('The date that you will be reminded (DD/MM/YYYY)').setRequired(true)
            )
            .addStringOption(opt =>
                opt
                    .setName('time_of_day')
                    .setDescription('The time of day that you will be reminded in UTC (HH:MM)')
                    .setRequired(true)
            )
            .addStringOption(opt =>
                opt.setName('title').setDescription('What you will be reminded of').setRequired(true)
            )
    );

module.exports = {
    data,
    category: 'Miscellaneous',
    async execute(interaction) {
        const userId = interaction.user.id;
        const command = interaction.options.getSubcommand();

        if (command === 'list') {
            const reminders = await remindSchema.find({ userId });

            if (!reminders[0]) {
                return await interaction.reply(`${failed} You do not have any reminders`);
            }

            const color = await getColor(interaction.guildId, userId);

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Reminders', iconURL: interaction.user.displayAvatarURL() })
                .setColor(color);

            for (const r of reminders) {
                embed.addFields({ name: `<t:${Math.ceil(r.time / 1000)}:f>`, value: r.title });
            }

            await interaction.reply({ embeds: [embed] });
        } else if (command === 'new') {
            let date = interaction.options.getString('date');
            const regex = /^\d{2}\/\d{2}\/\d{4}$/;

            if (!regex.test(date)) {
                return await interaction.reply({
                    content: `${failed} Please input a valid date in the format: DD/MM/YYYY`,
                    flags: MessageFlags.Ephemeral
                });
            }

            date = `${date.split('/')[1]}/${date.split('/')[0]}/${date.split('/')[2]}`;

            if (!Date.parse(date)) {
                return await interaction.reply({
                    content: `${failed} Please input a valid future date`,
                    flags: MessageFlags.Ephemeral
                });
            }

            const timeOfDay = interaction.options.getString('time_of_day');
            const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;

            if (!timeRegex.test(timeOfDay) || !Date.parse(`${date}-${timeOfDay}`)) {
                return await interaction.reply({
                    content: `${failed} Please input a valid time in the format: HH:MM`,
                    flags: MessageFlags.Ephemeral
                });
            }

            if (Date.parse(`${date}-${timeOfDay}`) < Date.now()) {
                return await interaction.reply({
                    content: `${failed} Please input a valid future date and time`,
                    flags: MessageFlags.Ephemeral
                });
            }

            const title = interaction.options.getString('title');
            const remindDate = new Date(`${date}-${timeOfDay}`).getTime();

            await new remindSchema({ userId, title, time: remindDate }).save();
            await interaction.reply(`${success} New reminder <t:${Math.ceil(remindDate / 1000)}:R>`);
        }
    }
};
