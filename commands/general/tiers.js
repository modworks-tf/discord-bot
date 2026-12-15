const { SlashCommandBuilder, EmbedBuilder, channelMention, roleMention } = require('discord.js');
const levels = require('../../util/levels');

const red = '792105469085876326';

const tiers = [
    {
        roleId: '808709200984408155',
        perks: [
            'Change nickname',
            'Redeem server points',
            '($) Premium worker',
            '($) Fishing rod',
            "External emoji's & sticker's"
        ]
    },
    {
        roleId: '808709254269632612',
        perks: ['($) Treasure chest', '($) Deep sea fishing pass', '($) Übercharge', 'Previous Perks']
    },
    {
        roleId: '808709277581574194',
        perks: ['($) Server points', 'Image perms', 'More color roles', '($) Custom color', 'Previous Perks']
    },
    {
        roleId: '808709296215818320',
        perks: ['Apply for staff', '($) High roller', '($) Crypto key', 'Previous Perks']
    },
    {
        roleId: '808709323361353748',
        perks: ['($) Custom role', 'Previous Perks']
    },
    {
        roleId: '808709366911860766',
        perks: ['More color roles', 'Previous Perks']
    },
    {
        roleId: '808709410142289980',
        perks: [`Access to ${channelMention(red)}`, 'Previous Perks']
    },
    {
        roleId: '808709484443992094',
        perks: ['($) Your mom pass', 'Previous Perks']
    },
    {
        roleId: '808709519819145306',
        perks: ['More color roles', 'Previous Perks']
    }
];

const data = new SlashCommandBuilder().setName('tiers').setDescription('Views the different tiers and their perks');

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const level = await levels.getLevel(interaction.guildId, interaction.user.id);
        let tier = Math.floor(level / 5) + 1;

        if (level >= 50) {
            tier = 10;
        }

        const embed = new EmbedBuilder()
            .setTitle('Level perks')
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setColor('#242429');

        for (let i = 0; i < tiers.length; i++) {
            embed.addFields({
                name: `Level ${5 * (i + 1)}`,
                value: `${roleMention(tiers[i].roleId)}\n\nPerks:\n${tiers[i].perks.map(p => `- ${p}\n`).join('')}`,
                inline: true
            });
        }

        await interaction.reply({ embeds: [embed] });
    }
};
