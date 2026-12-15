const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');

const profileSchema = require('../../models/profile');
const items = require('../../util/items');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('role')
    .setDescription('Configures your custom role')
    .addSubcommand(cmd => cmd.setName('info').setDescription('Information about your custom role'))
    .addSubcommand(cmd =>
        cmd
            .setName('name')
            .setDescription('Configures the name of your custom role')
            .addStringOption(opt =>
                opt.setName('text').setDescription('The name for your custom role').setMaxLength(50).setRequired(true)
            )
    )
    .addSubcommand(cmd =>
        cmd
            .setName('color')
            .setDescription('Configures the color of your custom role')
            .addStringOption(opt => opt.setName('hex').setDescription('The hex-value for the color').setRequired(true))
    );

module.exports = {
    data,
    category: 'Customization',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const inventory = await items.getItems(guildId, userId);

        if (!inventory['role']) {
            return await interaction.reply({
                content: `${failed} You do not have a customizable role`,
                flags: MessageFlags.Ephemeral
            });
        }

        const result = await profileSchema.findOne({ guildId, userId });
        let id = result.role;

        if (!result.role) {
            const role = await interaction.guild.roles.create();
            id = role.id;

            await profileSchema.findOneAndUpdate({ guildId, userId }, { guildId, userId, role: role.id });
            await interaction.member.roles.add(role.id);
        }

        const role = await interaction.guild.roles.cache.get(id);
        const command = interaction.options.getSubcommand();

        switch (command) {
            case 'info':
                const { id, name, hexColor } = role;
                const date = new Date(role.createdTimestamp).toLocaleDateString();

                const embed = new EmbedBuilder()
                    .setAuthor({ name: 'Custom Role', iconURL: interaction.user.displayAvatarURL() })
                    .setDescription(`_ID_ \`${id}\``)
                    .addFields(
                        {
                            name: 'Name',
                            value: name
                        },
                        {
                            name: 'Color',
                            value: hexColor
                        }
                    )
                    .setFooter({ text: `Created ${date}` })
                    .setColor(hexColor);

                await interaction.reply({ embeds: [embed] });

                break;
            case 'name':
                const text = interaction.options.getString('text');

                await role.setName(text);
                await interaction.reply(`${success} Set name to \`${text}\``);

                break;
            case 'color':
                const hex = interaction.options.getString('hex');
                const regex = /^#[0-9A-F]{6}$/i;

                if (!regex.test(hex)) {
                    return await interaction.reply({
                        content: `${failed} Please input a valid hex-value`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                await role.setColor(hex);
                await interaction.reply(`${success} Set color to \`${hex}\``);
        }
    }
};
