const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const cooldown = require('../../util/cooldown');
const items = require('../../util/items');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';
const nukeEmoji = '<:ujelbomba:1170058517512724670>';

const data = new SlashCommandBuilder()
    .setName('nuke')
    .setDescription("Nukes a member's entire balance")
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true));

module.exports = {
    data,
    category: 'Games',
    cooldown: '10m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const target = interaction.options.getUser('member');

        if (target === interaction.user || target.bot) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['ujelbomba']) {
            return await interaction.reply(`${failed} You need an Ujelbomba to nuke someone`);
        }

        const tBalance = await economy.getCoins(guildId, target.id);

        if (tBalance < 1) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({
                content: `${failed} ${target.displayName} does not have any ${coinsEmoji}`,
                flags: MessageFlags.Ephemeral
            });
        }

        await items.removeItems(guildId, userId, 'ujelbomba', 1);
        await economy.addCoins(guildId, target.id, -tBalance);

        await interaction.reply(`${success}${nukeEmoji} You nuked ${target.displayName}'s entire balance`);
    }
};
