const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';

const maxCoins = 1000000;

const data = new SlashCommandBuilder()
    .setName('coins')
    .setDescription('Edits the balance of a member')
    .addSubcommand(cmd =>
        cmd
            .setName('add')
            .setDescription('Adds coins to the balance of a member')
            .addIntegerOption(opt =>
                opt
                    .setName('amount')
                    .setDescription('The amount of coins')
                    .setMinValue(0)
                    .setMaxValue(maxCoins)
                    .setRequired(true)
            )
            .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false))
    )
    .addSubcommand(cmd =>
        cmd
            .setName('set')
            .setDescription('Sets the balance of a member')
            .addIntegerOption(opt =>
                opt
                    .setName('amount')
                    .setDescription('The amount of coins')
                    .setMinValue(0)
                    .setMaxValue(maxCoins)
                    .setRequired(true)
            )
            .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false))
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

module.exports = {
    data,
    category: 'Settings',
    async execute(interaction) {
        const target = interaction.options.getUser('member') || interaction.user;
        const amount = interaction.options.getInteger('amount');

        if (target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const command = interaction.options.getSubcommand();

        if (command === 'add') {
            await economy.addCoins(interaction.guildId, target.id, amount);
            await interaction.reply(
                `${success} Added ${amount.toLocaleString()} ${coinsEmoji} to ${
                    target === interaction.user ? 'your' : `${target.displayName}'s`
                } balance`
            );
        } else if (command === 'set') {
            await economy.setCoins(interaction.guildId, target.id, amount);
            await interaction.reply(
                `${success} Set ${
                    target === interaction.user ? 'your' : `${target.displayName}'s`
                } balance to ${amount.toLocaleString()} ${coinsEmoji}`
            );
        }
    }
};
