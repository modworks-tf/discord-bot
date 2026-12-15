const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getColor } = require('../../util/color');

const ppSchema = require('../../models/pp');

const data = new SlashCommandBuilder()
    .setName('pp')
    .setDescription('Measures your pp')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false));

module.exports = {
    data,
    category: 'Miscellaneous',
    async execute(interaction) {
        const target = interaction.options.getUser('member') || interaction.user;
        const length = Math.floor(Math.abs(Math.random() - Math.random()) * 102); // 99 + 3

        let pp;
        let size;

        switch (length) {
            case 0:
                size = '1 nm';
                break;
            case 1:
                pp = '·';
                size = '1 mm';
                break;
            case 2:
                pp = ':-';
                size = '1 cm';
                break;
            default:
                pp = '8' + '='.repeat(length - 3) + 'D';
                size = `${pp.length} cm`;
                break;
        }

        if (!target.bot) {
            let result = await ppSchema.findOne({ userId: target.id });

            if (!result) {
                result = await new ppSchema({ userId: target.id, longest: length, size }).save();
            }

            if (result.longest < length) {
                await ppSchema.updateOne({ userId: target.id }, { longest: length, size });
            }
        }

        const color = await getColor(interaction.guildId, target.id);

        const embed = new EmbedBuilder()
            .setAuthor({ name: `${target.displayName}'s PP Size`, iconURL: target.displayAvatarURL() })
            .setFooter({ text: size })
            .setColor(color);

        if (length) {
            embed.setDescription(pp);
        }

        await interaction.reply({ embeds: [embed] });
    }
};
