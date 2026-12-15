const { SlashCommandBuilder, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const data = new SlashCommandBuilder().setName('apply').setDescription('Apply for moderator on the server!');

module.exports = {
    data,
    category: 'General',
    tier: 5,
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('Moderator Application')
            .setDescription(
                'If you think you are eligible and willing to become a mod, please feel free to apply with this form'
            )
            .addFields({
                name: 'Important Notes',
                value: "1. Abide Discord's Terms of Service and Community Guidelines.\n2. Have a certain familiarity with Discord.\n3. Answer the questions in English.\n4. Be sure to check your answers before submitting.\n5. With time after submission, you will receive a Direct Message from one of the staff members, which will contain with your acceptance or denial.\n6. Staff members are not obligated to provide a reasoning for your denial.\n7. If you have not received an answer in 2 days, then please give one of the staff members a reminder. Please do not spam.\n9. Please fill this application in a professional manner."
            })
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('apply').setLabel('Apply').setStyle(ButtonStyle.Success)
        );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};
