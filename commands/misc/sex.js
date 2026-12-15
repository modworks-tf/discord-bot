const path = require('node:path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { SlashCommandBuilder, AttachmentBuilder, MessageFlags } = require('discord.js');

const kissSchema = require('../../models/kiss');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('sex')
    .setDescription('Does the sexing with someone')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true));

module.exports = {
    data,
    category: 'Miscellaneous',
    async execute(interaction) {
        const user = interaction.user;
        const target = interaction.options.getUser('member');

        if (target === user) {
            return await interaction.reply({ content: `${failed} Please mention someone else`, flags: MessageFlags.Ephemeral });
        }

        const image1 = target.displayAvatarURL({ extension: 'png', forceStatic: true });
        const image2 = user.displayAvatarURL({ extension: 'png', forceStatic: true });

        const filePath = path.join(__dirname, '..', '..', 'images', 'sex.png');

        const img = await loadImage(filePath);
        const avatar1 = await loadImage(image1);
        const avatar2 = await loadImage(image2);

        const canvas = createCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');

        ctx.drawImage(img, 0, 0);
        ctx.drawImage(avatar1, 255, 320, 165, 165);
        ctx.drawImage(avatar2, 280, 100, 165, 165);

        const data = canvas.toBuffer('image/png');
        const attachment = new AttachmentBuilder(data, { name: 'sex.png' });

        if (!target.bot) {
            let result = await kissSchema.findOne({ userId: target.id });

            if (!result) {
                result = await new kissSchema({ userId: target.id });
            }

            result.amount++;
            await result.save();
        }

        await interaction.reply({ files: [attachment] });
    }
};
