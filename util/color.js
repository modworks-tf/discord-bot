const { createCanvas, loadImage } = require('@napi-rs/canvas');
const profileSchema = require('../models/profile');

module.exports.getColor = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    return result?.color || '#242429';
};

module.exports.averageColor = async imageURL => {
    const canvas = createCanvas(128, 128);
    const ctx = canvas.getContext('2d');

    const avatarImage = await loadImage(imageURL);

    ctx.drawImage(avatarImage, 0, 0, canvas.width, canvas.height);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

    let totalRed = 0;
    let totalGreen = 0;
    let totalBlue = 0;

    for (let i = 0; i < imageData.length; i += 4) {
        totalRed += imageData[i];
        totalGreen += imageData[i + 1];
        totalBlue += imageData[i + 2];
    }

    const pixelCount = imageData.length / 4;
    const averageRed = Math.round(totalRed / pixelCount);
    const averageGreen = Math.round(totalGreen / pixelCount);
    const averageBlue = Math.round(totalBlue / pixelCount);

    const averageColor = `rgb(${averageRed} ${averageGreen} ${averageBlue})`;
    return averageColor;
};
