const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const itemData = require('../../data/items');

const { getColor } = require('../../util/color');
const economy = require('../../util/economy');
const bank = require('../../util/bank');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Gets someones balance')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false));

module.exports = {
    data,
    category: 'Economy',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const target = interaction.options.getUser('member') || interaction.user;

        if (target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const balance = await economy.getCoins(guildId, target.id);
        const bankBalance = await bank.getAmount(guildId, target.id);
        const bankMax = await bank.getMax(guildId, target.id);
        const inventory = await items.getItems(guildId, target.id);

        let worth = balance + bankBalance;

        if (Object.keys(inventory)) {
            for (const i in inventory) {
                const item = itemData.find(el => {
                    return el.id === i;
                });

                if (!item?.price.sell) continue;

                worth += item.price.sell * inventory[i];
            }
        }

        const color = await getColor(guildId, target.id);

        const embed = new EmbedBuilder()
            .setAuthor({ name: target.displayName, iconURL: target.displayAvatarURL() })
            .addFields(
                {
                    name: 'Net worth',
                    value: `${worth.toLocaleString()} ${coinsEmoji}`
                },
                {
                    name: 'Balance',
                    value: `${balance.toLocaleString()} ${coinsEmoji}`,
                    inline: true
                },
                {
                    name: 'Bank',
                    value: `${bankBalance.toLocaleString()} / ${bankMax.toLocaleString()} ${coinsEmoji}`,
                    inline: true
                }
            )
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setColor(color);

        await interaction.reply({ embeds: [embed] });
    }
};
