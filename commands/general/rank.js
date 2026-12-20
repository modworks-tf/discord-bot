const path = require('node:path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { SlashCommandBuilder, AttachmentBuilder, MessageFlags } = require('discord.js');

const profileSchema = require('../../models/profile');

const { getColor, averageColor } = require('../../util/color');
const levels = require('../../util/levels');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('rank')
    .setDescription('Shows the level and rank of a member')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(false));

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const target = interaction.options.getUser('member') || interaction.user;

        if (target.bot) {
            return await interaction.reply({
                content: `${failed} Please mention a valid member`,
                flags: MessageFlags.Ephemeral
            });
        }

        await interaction.deferReply();

        const level = await levels.getLevel(guildId, target.id);
        const xp = await levels.getXp(guildId, target.id);

        const requiredXp = level ** 2 + 50 * level + 100;

        const results = await profileSchema
            .find({
                guildId
            })
            .sort({
                level: -1,
                xp: -1
            });

        const el = results.find(m => m.userId === target.id);
        const rank = results.indexOf(el) + 1;

        let color = await getColor(guildId, target.id);
        const imageURL = target.displayAvatarURL({ extension: 'png', forceStatic: true });

        if (color === '#242429') {
            color = await averageColor(imageURL);
        }

        const avatar = await loadImage(imageURL);

        let width = 868;
        let height = 210;

        const background = '#2A2933';
        const font = 'Ubuntu';

        const fontPath = path.join(__dirname, '..', '..', 'fonts', 'ubuntubold.ttf');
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

        // Rectangle
        x = 217;
        y = 142;
        width = 600;
        height = 32;
        borderRadius = 50;

        border(x, y, width, height, borderRadius);

        ctx.fillStyle = '#55545C';
        ctx.fill();

        // Progress Bar
        width = calculateProgress(width);

        border(x, y, width, height, borderRadius);

        ctx.fillStyle = color;
        ctx.fill();

        // Username
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `32px ${font}`;
        ctx.fillText(shorten(target.displayName, 15), 217, 36);

        // Rank
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `22px ${font}`;
        ctx.fillText(`Rank ${rank}`, 217, 98);

        // Level
        ctx.fillText(`Level ${level}`, 346, 98);

        // XP
        ctx.textAlign = 'right';
        ctx.fillText(`${toAbbrev(xp)} / ${toAbbrev(requiredXp)}`, 800, 98);

        // Avatar
        x = 50;
        y = 40;
        width = 130;
        height = 130;
        borderRadius = 10;

        border(x, y, width, height, borderRadius);
        ctx.clip();
        ctx.drawImage(avatar, x, y, width, height);

        const data = canvas.toBuffer('image/png');
        const attachment = new AttachmentBuilder(data, { name: 'level.png' });

        await interaction.editReply({ files: [attachment] });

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

        function toAbbrev(num) {
            let decPlaces = Math.pow(10, 1);
            var abbrev = ['K', 'M', 'B', 'T'];
            for (var i = abbrev.length - 1; i >= 0; i--) {
                var size = Math.pow(10, (i + 1) * 3);
                if (size <= num) {
                    num = Math.round((num * decPlaces) / size) / decPlaces;
                    if (num == 1000 && i < abbrev.length - 1) {
                        num = 1;
                        i++;
                    }
                    num += abbrev[i];
                    break;
                }
            }
            return `${num}`;
        }

        function calculateProgress(progressWidth) {
            let width = (xp * progressWidth) / requiredXp;
            if (width > progressWidth) width = progressWidth;
            return parseInt(width) || 0;
        }

        function shorten(text, len) {
            if (text.length <= len) return text;
            return text.substr(0, len).trim() + '...';
        }
    }
};
