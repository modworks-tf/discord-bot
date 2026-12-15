const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const items = require('../../util/items');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('trickstab')
    .setDescription('Trickstabs a member, wins you 100 coins!')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true));

module.exports = {
    data,
    category: 'Games',
    cooldown: '5m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['kunai']) {
            return await interaction.reply({
                content: `${failed} You do not have a Conniver's Kunai`,
                flags: MessageFlags.Ephemeral
            });
        }

        const target = interaction.options.getUser('member');

        if (target === interaction.user || target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const award = 100;
        await economy.addCoins(guildId, userId, award);

        const embed = new EmbedBuilder()
            .setAuthor({ name: '✅ Success', iconURL: interaction.user.displayAvatarURL() })
            .setDescription(`You successfully trickstabed ${target.displayName}`)
            .addFields({ name: 'Reward', value: `${coinsEmoji} \`+ ${award.toLocaleString()}\`` })
            .setColor('#00E09D');

        await interaction.reply({ embeds: [embed] });
    }
};
