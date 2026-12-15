const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const mongoose = require('mongoose');
const questionSchema = require('../../models/qotd');

const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('qotd')
    .setDescription('Manages the questions in the pool')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Adds a daily question to the pool')
            .addStringOption(opt =>
                opt
                    .setName('category')
                    .setDescription('The category for the question')
                    .addChoices(
                        { name: 'Food', value: 'Food' },
                        { name: 'General', value: 'General' },
                        { name: 'Movies', value: 'Movies' },
                        { name: 'Music', value: 'Music' },
                        { name: 'Videogames', value: 'Videogames' }
                    )
                    .setRequired(true)
            )
            .addStringOption(opt =>
                opt.setName('text').setDescription('The question you want to ask').setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('check')
            .setDescription('Views the database entry for a given question')
            .addStringOption(opt =>
                opt
                    .setName('query')
                    .setDescription('The question you want to view (find it by searching)')
                    .setAutocomplete(true)
                    .setRequired(true)
            )
    )

    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const command = interaction.options.getSubcommand();

        if (command == 'add') {
            const category = interaction.options.getString('category');
            const content = interaction.options.getString('text');

            const results = await questionSchema.find();
            const askedList = [];

            for (const result of results) {
                askedList.push(result.asked);
            }

            const asked = Math.min(...askedList);

            await new questionSchema({ category, content, asked }).save();
            await interaction.reply(`${success} Question added`);
        } else if (command == 'check') {
            const id = interaction.options.getString('query');
            const question = await questionSchema.findById(new mongoose.Types.ObjectId(id));

            const entry = `\`\`\`json\n{\n\tcategory: "${question.category}",\n\tcontent: "${question.content}",\n\tasked: ${question.asked}\n}\`\`\``;
            await interaction.reply(entry);
        }
    }
};
