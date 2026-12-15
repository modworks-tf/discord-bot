const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    AttachmentBuilder
} = require('discord.js');
const path = require('node:path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

const right = '<:right:1125085928755576872>';

const data = new SlashCommandBuilder()
    .setName('guess')
    .setDescription('You imagine a number and the bot will try to guess it');

module.exports = {
    data,
    category: 'Games',
    cooldown: '1m',
    async execute(interaction) {
        let INumber = 0;

        const embed = new EmbedBuilder()
            .setColor(0xff0000)
            .setTitle('Imagine a number between 1 - 30')
            .setDescription('Ready?');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('Cancel').setLabel('Cancel').setStyle(ButtonStyle.Danger),
            new ButtonBuilder().setCustomId('yes').setEmoji(right).setStyle(ButtonStyle.Secondary)
        );

        await interaction.reply({ embeds: [embed], components: [row] });

        const filter = i => i.user.id === interaction.user.id && (i.customId === 'Cancel' || i.customId === 'yes');

        try {
            const confirmation = await interaction.channel.awaitMessageComponent({ filter, time: 60000 });

            if (confirmation.customId === 'Cancel') {
                await confirmation.update({ content: 'Command cancelled.', components: [] });
            } else if (confirmation.customId === 'yes') {
                await confirmation.update({
                    content: 'Starting the guessing game... \nDo you see your number?',
                    components: []
                });
                await sendImage(0, interaction);
            }

            async function sendImage(pictureNumber, interaction) {
                if (pictureNumber > 4) {
                    await interaction.followUp({
                        content: `The number you are thinking of is ${INumber}.`,
                        components: []
                    });
                    return;
                }

                const imagePath = path.join(__dirname, '..', '..', 'images', pictureNumber + '.png');
                const img = await loadImage(imagePath);
                const canvas = createCanvas(img.width, img.height);
                const ctx = canvas.getContext('2d');

                ctx.drawImage(img, 0, 0);

                const buffer = canvas.toBuffer('image/png');
                const attachment = new AttachmentBuilder(buffer, { name: 'img.png' });

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('no').setLabel('No').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('yes').setLabel('Yes').setStyle(ButtonStyle.Success)
                );

                await interaction.editReply({ embeds: [], files: [attachment], components: [row] });

                try {
                    const buttonFilter = i =>
                        i.user.id === interaction.user.id && (i.customId === 'yes' || i.customId === 'no');
                    const confirmation = await interaction.channel.awaitMessageComponent({
                        filter: buttonFilter,
                        time: 60000
                    });

                    if (confirmation.customId === 'yes') {
                        switch (pictureNumber) {
                            case 0:
                                INumber += 1;
                                break;
                            case 1:
                                INumber += 2;
                                break;
                            case 2:
                                INumber += 4;
                                break;
                            case 3:
                                INumber += 8;
                                break;
                            case 4:
                                INumber += 16;
                                break;
                        }
                        await confirmation.update({
                            content: `Continuing with the next image... ${
                                pictureNumber + 1
                            }/5 \nDo you see your number?`,
                            components: []
                        });
                        await sendImage(pictureNumber + 1, interaction);
                    } else if (confirmation.customId === 'no') {
                        await confirmation.update({
                            content: `Moving to the next image... ${pictureNumber + 1}/5 \nDo you see your number?`,
                            components: []
                        });
                        await sendImage(pictureNumber + 1, interaction);
                    }
                } catch (error) {
                    await interaction.editReply({
                        content: 'You took too long to respond.',
                        components: [],
                        embeds: [],
                        attachments: []
                    });
                }
            }
        } catch (e) {
            const errorEmbed = new EmbedBuilder().setColor(0xff0000).setDescription('You took too long to respond.');

            await interaction.editReply({ embeds: [errorEmbed], components: [] });
        }
    }
};
