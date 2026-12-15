const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const chest = '<a:chest:1109563057304240238>';

const data = new SlashCommandBuilder()
    .setName('open')
    .setDescription('Try your luck with opening treasure chests!')
    .addSubcommand(cmd =>
        cmd
            .setName('amount')
            .setDescription('Opens an amount of chests')
            .addIntegerOption(opt =>
                opt.setName('value').setDescription('The amount of chests to open').setMinValue(1).setRequired(true)
            )
    )
    .addSubcommand(cmd => cmd.setName('all').setDescription('Opens all the chests that you have'));

module.exports = {
    data,
    category: 'Games',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['chest']) {
            return await interaction.reply({
                content: `${failed} You do not have any treasure chests to open`,
                flags: MessageFlags.Ephemeral
            });
        }

        const command = interaction.options.getSubcommand();
        let amount;

        if (command === 'all') {
            amount = inventory['chest'];
        } else {
            amount = interaction.options.getInteger('value');
        }

        if (amount > inventory['chest']) {
            return await interaction.reply({
                content: `${failed} You do not have that many treasure chests to open`,
                flags: MessageFlags.Ephemeral
            });
        }

        await items.removeItems(guildId, userId, 'chest', amount);

        const crate = itemData.filter(item => {
            return item.type === 'Collectable';
        });

        const weight = [].concat(...crate.map(obj => Array(obj.chance * 1000).fill(obj)));
        const earnings = {};

        await interaction.deferReply();

        for (let i = 0; i < amount; i++) {
            const pick = weight[Math.floor(Math.random() * weight.length)];
            earnings[pick.id] = (earnings[pick.id] || 0) + 1;

            await items.addItems(guildId, userId, pick.id, 1);
        }

        let text = '';

        for (i in earnings) {
            const item = itemData.find(el => {
                return el.id === i;
            });

            text += `${earnings[i]} ${item.emoji} ${item.name}\n`;
        }

        const embed = new EmbedBuilder()
            .setTitle(`${chest} Treasure Chest`)
            .setDescription(text)
            .setFooter({ text: interaction.user.displayName, iconURL: interaction.user.displayAvatarURL() })
            .setColor('#ffd000');

        await interaction.editReply({ embeds: [embed] });
    }
};
