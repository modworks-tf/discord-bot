const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const profileSchema = require('../../models/profile');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('color')
    .setDescription('Configures/views your custom color')
    .addSubcommand(cmd => cmd.setName('current').setDescription('Views your current color'))
    .addSubcommand(cmd =>
        cmd
            .setName('set')
            .setDescription('Sets your color to a hex')
            .addStringOption(opt =>
                opt.setName('hex').setDescription('The hex-value for the desired color').setRequired(true)
            )
    );

module.exports = {
    data,
    category: 'Customization',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['color']) {
            return await interaction.reply({
                content: `${failed} You do not have a customizable color`,
                flags: MessageFlags.Ephemeral
            });
        }

        const command = interaction.options.getSubcommand();
        const result = await profileSchema.findOne({ guildId, userId });

        switch (command) {
            case 'current':
                await interaction.reply(`Your color is \`${result.color}\``);

                break;
            case 'set':
                const hex = interaction.options.getString('hex');
                const regex = /^#[0-9A-F]{6}$/i;

                if (!regex.test(hex)) {
                    return await interaction.reply({
                        content: `${failed} Please input a valid hex-value`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                await profileSchema.findOneAndUpdate({ guildId, userId }, { guildId, userId, color: hex });
                await interaction.reply(`${success} Set color to \`${hex}\``);
        }
    }
};
