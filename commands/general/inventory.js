const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const interactionSchema = require('../../models/interactions');
const itemData = require('../../data/items');

const { getColor } = require('../../util/color');
const inventory = require('../../util/items');

const failed = '<:failed:1109558702740078654>';

const farLeft = '<:far_left:1125085866365300877>';
const left = '<:left:1125085907121360928>';
const right = '<:right:1125085928755576872>';
const farRight = '<:far_right:1125085951325126766>';

const data = new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('Views the inventory of a member')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false));

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const target = interaction.options.getUser('member') || interaction.user;

        if (target.bot) {
            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const items = await inventory.getItems(guildId, target.id);
        const itemsArr = Object.keys(items).sort();

        if (itemsArr.length < 1) {
            return await interaction.reply(
                `${failed} ${target === interaction.user ? 'You do' : `${target.displayName} does`} not have any items`
            );
        }

        const size = 5;
        const pages = Math.ceil(itemsArr.length / size);
        const page = itemsArr.slice(0, size);

        const color = await getColor(guildId, target.id);

        const embed = new EmbedBuilder()
            .setAuthor({ name: `${target.displayName}'s inventory`, iconURL: target.displayAvatarURL() })
            .setFooter({ text: `Page 1 of ${pages}` })
            .setColor(color);

        for (const item of page) {
            const el = itemData.find(i => {
                return i.id === item;
            });

            const { name, id, emoji, type } = el;
            embed.addFields({ name: `${emoji} ${name} — ${items[item]}`, value: `*ID* \`${id}\` — ${type}` });
        }

        if (pages === 1) {
            return await interaction.reply({ embeds: [embed] });
        }

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('inventory_far_left')
                .setEmoji(farLeft)
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true),
            new ButtonBuilder()
                .setCustomId('inventory_left')
                .setEmoji(left)
                .setStyle(ButtonStyle.Secondary)
                .setDisabled(true),
            new ButtonBuilder().setCustomId('inventory_right').setEmoji(right).setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('inventory_far_right').setEmoji(farRight).setStyle(ButtonStyle.Secondary)
        );

        const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });
        await new interactionSchema({ _id: message.interaction.id, targetId: target.id }).save();
    }
};
