const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    roleMention
} = require('discord.js');

const supportId = '898553229724504106';

const data = new SlashCommandBuilder().setName('faq').setDescription('Frequently asked questions related to TF2');

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('Frequently Asked Questions')
            .setDescription(
                `Please select an option relevant to your question. Should none of the following solutions work, feel free to ping ${roleMention(
                    supportId
                )} and we'll reach out to you as soon as we can!`
            )
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new StringSelectMenuBuilder()
                .setCustomId('faq')
                .setPlaceholder('Select a question')
                .setMinValues(1)
                .setMaxValues(1)
                .addOptions(
                    {
                        label: 'Where can I find the mods?',
                        value: '0'
                    },
                    {
                        label: "The color changing crosshair isn't working?",
                        value: '1'
                    },
                    {
                        label: "Weapon specific crosshairs isn't working?",
                        value: '2'
                    },
                    {
                        label: "LOD Tweaks for AMD isn't working?",
                        value: '3'
                    },
                    {
                        label: "15.2 lerp isn't working?",
                        value: '4'
                    },
                    {
                        label: 'How can I get more fps?',
                        value: '5'
                    }
                )
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
