const path = require('node:path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js');

const profileSchema = require('../models/profile');
const economy = require('../util/economy');
const { guildId: mancaveId } = require('../config');

const channelId = '792097345445429279';
const tierId = '808709068653854783';

const rules = 'https://discord.com/channels/792094075239006228/792094470769606678/913328075406708796';

module.exports = client => {
    client.on('guildMemberAdd', async member => {
        const guildId = member.guild.id;
        if (guildId !== mancaveId) return;

        const schema = await profileSchema.findOne({ guildId, userId: member.id });

        if (!schema) {
            await new profileSchema({ guildId, userId: member.id }).save();
        }

        const startCoins = 100;

        await member.roles.add(tierId);
        await economy.addCoins(guildId, member.id, startCoins);

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Welcome to modworks.tf!', iconURL: client.user.displayAvatarURL() })
            .setDescription(
                `Hello! I am Task Manager, the main bot in ${member.guild.name}\nYou can find the rules of the server [here](${rules})`
            )
            .addFields({
                name: 'Important notes',
                value: '- All the TF2-mods can be found in <#792094383973072926>\n- To find a specific mod, use the command `/mods`\n- Use the command `/notify` to get notified whenever there is a giveaway, new video, stream or event ongoing'
            })
            .setColor('#242429');

        try {
            await member.send({ embeds: [embed] });
        } catch (error) {
            console.error(error);
        }

        // Welcome card
        const memberCount = member.guild.memberCount;
        const image = member.displayAvatarURL({ extension: 'png', forceStatic: true });

        const avatar = await loadImage(image);
        const waving = await loadImage(path.join(__dirname, '..', 'images', 'waving.png'));

        let width = 868;
        let height = 210;

        const background = '#2A2933';
        const font = 'Ubuntu';

        const fontPath = path.join(__dirname, '..', 'fonts', 'ubuntubold.ttf');
        GlobalFonts.registerFromPath(fontPath, font);

        const canvas = createCanvas(width, height);
        const ctx = canvas.getContext('2d');

        // Background
        let x = 0;
        let y = 0;
        let borderRadius = 20;

        border(x, y, width, height, borderRadius);

        ctx.fillStyle = background;
        ctx.fill();

        // Waving hand
        ctx.drawImage(waving, 301, 39, 66, 66);

        // Username
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `50px ${font}`;
        ctx.fillText(shorten(member.displayName, 10), 389, 48);

        // Welcome text
        const lastDigit = String(memberCount).slice(-1);
        let time = 'th';

        switch (lastDigit) {
            case '1':
                time = 'st';
                break;
            case '2':
                time = 'nd';
                break;
            case '3':
                time = 'rd';
                break;
        }

        ctx.fillStyle = '#DDDDDD';
        ctx.font = `36px ${font}`;
        ctx.fillText(`You are the ${memberCount}${time} member`, 301, 122);

        // Avatar
        x = 84;
        y = 30;
        width = 150;
        height = 150;
        borderRadius = 10;

        border(x, y, width, height, borderRadius);
        ctx.clip();
        ctx.drawImage(avatar, x, y, width, height);

        const data = canvas.toBuffer('image/png');
        const attachment = new AttachmentBuilder(data, { name: 'welcome.png' });

        const channel = member.guild.channels.cache.get(channelId);
        channel.send({ files: [attachment] });

        function border(x, y, w, h, r) {
            if (w < 2 * r) r = w / 2;
            if (h < 2 * r) r = h / 2;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
            ctx.restore();
        }

        function shorten(text, len) {
            if (text.length <= len) return text;
            return text.substr(0, len).trim() + '...';
        }
    });
};
