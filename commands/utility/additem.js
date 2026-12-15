const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('additem')
    .setDescription('Adds items to the inventory of a member')
    .addIntegerOption(opt =>
        opt.setName('amount').setDescription('The amount of items to add').setMinValue(1).setRequired(true)
    )
    .addStringOption(opt => opt.setName('item').setDescription('The item to add').setRequired(true))
    .addUserOption(opt =>
        opt.setName('member').setDescription('The member that shall receive the item(s)').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Utility',
    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');
        const input = interaction.options.getString('item').toLowerCase();
        const target = interaction.options.getUser('member') || interaction.user;

        if (target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const item = itemData.find(item => {
            return item.name.toLowerCase() === input || item.id === input;
        });

        if (!item) {
            return await interaction.reply({ content: `${failed} Please input a valid item name/id`, flags: MessageFlags.Ephemeral });
        }

        await items.addItems(interaction.guildId, target.id, item.id, amount);
        await interaction.reply(
            `${success} Added ${amount} ${item.name} to ${
                target === interaction.user ? 'your' : `${target.displayName}'s`
            } inventory`
        );
    }
};
