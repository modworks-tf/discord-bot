const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const modSchema = require('../../models/mods');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('mod')
    .setDescription('Manages the mods in the server')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Adds a mod to the list')
            .addStringOption(opt => opt.setName('name').setDescription('The name of the TF2 mod').setRequired(true))
            .addStringOption(opt =>
                opt.setName('link').setDescription('The message link to the TF2 mod').setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('remove')
            .setDescription('Removes a mod from the list')
            .addIntegerOption(opt =>
                opt.setName('number').setDescription('The number of the TF2 mod').setMinValue(1).setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('rename')
            .setDescription('Renames a mod in the list')
            .addIntegerOption(opt =>
                opt.setName('number').setDescription('The number of the TF2 mod').setMinValue(1).setRequired(true)
            )
            .addStringOption(opt =>
                opt.setName('name').setDescription('The new name for the TF2 mod').setRequired(true)
            )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const command = interaction.options.getSubcommand();

        if (command === 'add') {
            const name = interaction.options.getString('name');
            const link = interaction.options.getString('link');

            await modSchema.create({ name, link });
            await interaction.reply(`${success} Added the TF2 mod to the list`);
        } else if (command === 'remove') {
            const number = interaction.options.getInteger('number');
            const mods = await modSchema.find();

            if (number > mods.length) {
                return await interaction.reply({ content: `${failed} Please input a valid number`, flags: MessageFlags.Ephemeral });
            }

            const mod = mods[number - 1];

            await modSchema.deleteOne({ _id: mod._id });
            await interaction.reply(`${success} Removed the TF2 mod from the list`);
        } else {
            const number = interaction.options.getInteger('number');
            const name = interaction.options.getString('name');
            const mods = await modSchema.find();

            if (number > mods.length) {
                return await interaction.reply({ content: `${failed} Please input a valid number`, flags: MessageFlags.Ephemeral });
            }

            const mod = mods[number - 1];

            await modSchema.updateOne({ _id: mod._id }, { name });
            await interaction.reply(`${success} Updated the name for the TF2 mod`);
        }
    }
};
