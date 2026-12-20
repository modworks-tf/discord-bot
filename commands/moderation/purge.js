const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Clears messages from a channel with filters')
    .addIntegerOption(opt =>
        opt
            .setName('amount')
            .setDescription('The amount of messages to clear')
            .setMinValue(1)
            .setMaxValue(100)
            .setRequired(true)
    )
    .addStringOption(opt =>
        opt
            .setName('filter')
            .setDescription('The type of messages to clear')
            .addChoices(
                { name: 'All', value: 'all' },
                { name: 'Bots', value: 'bots' },
                { name: 'Humans', value: 'humans' },
                { name: 'Matched text', value: 'matchtext' }
            )
            .setRequired(true)
    )
    .addStringOption(opt =>
        opt
            .setName('text')
            .setDescription('Delete messages with this content')
            .setMinLength(1)
            .setMaxLength(50)
            .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
    data,
    category: 'Moderation',
    async execute(interaction) {
        const filter = interaction.options.getString('filter');
        const amount = interaction.options.getInteger('amount');
        let deleted;

        switch (filter) {
            case 'all':
                const allMessages = await interaction.channel.messages.fetch({ limit: amount });
                deleted = await interaction.channel.bulkDelete(allMessages, true);

                break;
            case 'bots':
                const bots = await interaction.channel.messages.fetch({ limit: amount });
                const botMessages = bots.filter(message => message.author.bot);
                deleted = await interaction.channel.bulkDelete(botMessages, true);

                break;
            case 'humans':
                const humans = await interaction.channel.messages.fetch({ limit: amount });
                const humanMessages = humans.filter(message => !message.author.bot);
                deleted = await interaction.channel.bulkDelete(humanMessages, true);

                break;
            case 'matchtext':
                const text = interaction.options.getString('text');

                if (!text || text.length > 50) {
                    return await interaction.reply({
                        content: `${failed} Invalid text provided (length must be <= 50)`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const matchedText = await interaction.channel.messages.fetch({ limit: amount });
                const matchedTextMessages = matchedText.filter(message => message.content == text);

                deleted = await interaction.channel.bulkDelete(matchedTextMessages, true);

                break;
        }

        await interaction.reply({ content: `${success} Purged ${deleted.size} message${deleted.size !== 1 ? 's' : ''}` });
    }
};
