const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const birthdaySchema = require('../../models/birthday');

const months = {
    1: { name: 'January', days: 31 },
    2: { name: 'February', days: 29 },
    3: { name: 'March', days: 31 },
    4: { name: 'April', days: 30 },
    5: { name: 'May', days: 31 },
    6: { name: 'June', days: 30 },
    7: { name: 'July', days: 31 },
    8: { name: 'August', days: 31 },
    9: { name: 'September', days: 30 },
    10: { name: 'October', days: 31 },
    11: { name: 'November', days: 30 },
    12: { name: 'December', days: 31 }
};

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('birthday')
    .setDescription('Lets others know when it is your birthday!')
    .addStringOption(opt =>
        opt
            .setName('date')
            .setDescription('The date of your birthday, in the format: DD/MM (for instance 23/02)')
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'Miscellaneous',
    async execute(interaction) {
        const userId = interaction.user.id;

        const date = interaction.options.getString('date');
        const regex = /^[0-9]{2}[\/][0-9]{2}$/g;

        const day = parseInt(date.slice(0, 2));
        const month = parseInt(date.slice(3, 5));

        if (!regex.test(date) || !months[month] || day > months[month].days) {
            return await interaction.reply({
                content: `${failed} Please input a valid date in the format: DD/MM`,
                flags: MessageFlags.Ephemeral
            });
        }

        const lastDigit = String(day).slice(-1);
        let time = 'th';

        switch (lastDigit) {
            case '1':
                time = 'st';
                break;
            case '2':
                time = 'nd';
                break;
            case '3':
                time = 'rd';
                break;
        }

        if (day >= 11 && day <= 13) {
            time = 'th';
        }

        const result = await birthdaySchema.findOne({ userId });

        if (!result) {
            await new birthdaySchema({ userId, day, month }).save();
        } else {
            await birthdaySchema.updateOne({ userId }, { day, month });
        }

        await interaction.reply(`${success} Set your birthday to the ${day}${time} of ${months[month].name}`);
    }
};
