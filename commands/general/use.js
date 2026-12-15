const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const itemData = require('../../data/items');
const profileSchema = require('../../models/profile');

const items = require('../../util/items');
const levels = require('../../util/levels');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('use')
    .setDescription('Uses item that are usable')
    .addIntegerOption(opt =>
        opt.setName('amount').setDescription('The amount of items to use').setMinValue(1).setRequired(true)
    )
    .addStringOption(opt =>
        opt.setName('item').setDescription('The item you want to use').setAutocomplete(true).setRequired(true)
    );

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const input = interaction.options.getString('item');

        const item = itemData.find(item => {
            return item.name.toLowerCase() === input || item.id === input;
        });

        if (!item) {
            return await interaction.reply({
                content: `${failed} Please input a valid item name/id`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (!item.use) {
            return await interaction.reply({ content: `${failed} ${item.name} is not usable`, flags: MessageFlags.Ephemeral });
        }

        const inventory = await items.getItems(guildId, userId);

        if (!inventory[item.id]) {
            return await interaction.reply({ content: `${failed} You do not have this item`, flags: MessageFlags.Ephemeral });
        }

        const amount = interaction.options.getInteger('amount');

        if (amount > inventory[item.id]) {
            return await interaction.reply({
                content: `${failed} Please input an amount less or equal to what you have`,
                flags: MessageFlags.Ephemeral
            });
        }

        const result = await profileSchema.findOne({ guildId, userId });

        switch (item.id) {
            case 'bankslots':
                result.bank.max += 5000 * amount;

                break;
            case 'coffee':
                if (result.perks.coffee.active) {
                    result.perks.coffee.duration += item.duration * amount;

                    break;
                }

                result.perks.coffee.active = true;
                result.perks.coffee.duration = item.duration;
                result.perks.coffee.used = Date.now();

                break;
            case 'sushi':
                const xp = 100 * amount;
                await levels.addXp(xp, interaction);

                break;
            case 'ubercharge':
                if (result.boost > 0) {
                    return await interaction.reply(`${failed} That item is already in use`);
                }

                result.boost += 0.25;

                break;
        }

        await items.removeItems(guildId, userId, item.id, amount);
        await result.save();

        await interaction.reply(`${success} Used ${amount} ${item.name}`);
    }
};
