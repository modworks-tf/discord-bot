const path = require('node:path');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');

const profileSchema = require('../../models/profile');
const messagesSchema = require('../../models/messages');
const ppSchema = require('../../models/pp');
const kissSchema = require('../../models/kiss');

const choices = [
    { name: 'Coins', value: 'coins' },
    { name: 'Level', value: 'level' },
    { name: 'Messages', value: 'messages' },
    { name: 'PP Size', value: 'pp' },
    { name: 'Kisses', value: 'kisses' }
];

const data = new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Views various leaderboards for some fun stats')
    .addStringOption(opt =>
        opt
            .setName('name')
            .setDescription('The leaderboard you want to view')
            .setChoices(...choices)
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const leaderboard = interaction.options.getString('name');

        await interaction.deferReply();

        // Canvas
        let width = 800;
        let height = 850;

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

        ctx.save();
        border(x, y, width, height, borderRadius);
        ctx.restore();

        ctx.fillStyle = background;
        ctx.fill();

        if (leaderboard === 'coins') {
            let list = [];
            const results = await profileSchema.find({ guildId });

            for (const r of results) {
                list.push([r.userId, r.coins + r.bank.amount]);
            }

            list.sort((a, b) => b[1] - a[1]);
            if (list.length > 10) list.length = 10;

            // Ranks
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `30px ${font}`;

            for (let i = 0; i < list.length; i++) {
                ctx.fillText(`${i + 1}.`, canvas.width - 708, 44 + i * 81);
            }

            const coinsPath = path.join(__dirname, '..', '..', 'images', 'coins.png');
            const coins = await loadImage(coinsPath);

            // Coin Emojis
            for (let i = 0; i < list.length; i++) {
                ctx.drawImage(coins, 699, 40 + 81 * i, 40, 40);
            }

            for (let c = 0; c < list.length; c++) {
                const [userId, total] = list[c];
                const user = await fetchUser(userId);

                // Avatar
                x = 104;
                y = 28 + 81 * c;
                width = 64;
                height = 64;
                borderRadius = 10;

                const pfp = user.displayAvatarURL({ extension: 'png', forceStatic: true });
                const avatar = await loadImage(pfp);

                ctx.save();
                border(x, y, width, height, borderRadius);
                ctx.clip();
                ctx.drawImage(avatar, x, y, width, height);
                ctx.restore();

                // Username
                ctx.textAlign = 'left';
                x = 189;
                y = 44 + 81 * c;
                ctx.fillText(shorten(user.displayName, 10), x, y);

                // Coins
                ctx.textAlign = 'right';
                x = ctx.canvas.width - 112;
                ctx.fillText(total.toLocaleString(), x, y);
            }
        } else if (leaderboard === 'level') {
            const results = await profileSchema
                .find({
                    guildId
                })
                .sort({
                    level: -1,
                    xp: -1
                })
                .limit(10);

            // Ranks
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `30px ${font}`;

            for (let i = 0; i < results.length; i++) {
                ctx.fillText(`${i + 1}.`, canvas.width - 708, 44 + i * 81);
            }

            const xpEmojiPath = path.join(__dirname, '..', '..', 'images', 'xp.png');
            const xpEmoji = await loadImage(xpEmojiPath);

            // XP Emojis
            for (let i = 0; i < results.length; i++) {
                ctx.drawImage(xpEmoji, 699, 40 + 81 * i, 40, 40);
            }

            for (let c = 0; c < results.length; c++) {
                const { userId, level = 1, xp = 0 } = results[c];
                const user = await fetchUser(userId);

                // Avatar
                x = 104;
                y = 28 + 81 * c;
                width = 64;
                height = 64;
                borderRadius = 10;

                const pfp = user.displayAvatarURL({ extension: 'png', forceStatic: true });
                const avatar = await loadImage(pfp);

                ctx.save();
                border(x, y, width, height, borderRadius);
                ctx.clip();
                ctx.drawImage(avatar, x, y, width, height);
                ctx.restore();

                // Username
                ctx.textAlign = 'left';
                x = 189;
                y = 44 + 81 * c;
                ctx.fillText(shorten(user.displayName, 10), x, y);

                // XP
                ctx.textAlign = 'right';
                x = ctx.canvas.width - 112;
                ctx.fillText(`${level.toLocaleString()} (${toAbbrev(xp)})`, x, y);
            }
        } else if (leaderboard === 'messages') {
            const results = await messagesSchema
                .find({
                    guildId
                })
                .sort({
                    amount: -1
                })
                .limit(10);

            // Ranks
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `30px ${font}`;

            for (let i = 0; i < results.length; i++) {
                ctx.fillText(`${i + 1}.`, canvas.width - 708, 44 + i * 81);
            }

            const msgEmojiPath = path.join(__dirname, '..', '..', 'images', 'message.png');
            const msgEmoji = await loadImage(msgEmojiPath);

            // Message Emojis
            for (let i = 0; i < results.length; i++) {
                ctx.drawImage(msgEmoji, 699, 40 + 81 * i, 40, 40);
            }

            for (let c = 0; c < results.length; c++) {
                const { userId, amount } = results[c];
                const user = await fetchUser(userId);

                // Avatar
                x = 104;
                y = 28 + 81 * c;
                width = 64;
                height = 64;
                borderRadius = 10;

                const pfp = user.displayAvatarURL({ extension: 'png', forceStatic: true });
                const avatar = await loadImage(pfp);

                ctx.save();
                border(x, y, width, height, borderRadius);
                ctx.clip();
                ctx.drawImage(avatar, x, y, width, height);
                ctx.restore();

                // Username
                ctx.textAlign = 'left';
                x = 189;
                y = 44 + 81 * c;
                ctx.fillText(shorten(user.displayName, 10), x, y);

                // Messages
                ctx.textAlign = 'right';
                x = ctx.canvas.width - 112;
                ctx.fillText(amount.toLocaleString(), x, y);
            }
        } else if (leaderboard === 'pp') {
            const results = await ppSchema
                .find()
                .sort({
                    longest: -1
                })
                .limit(10);

            // Ranks
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `30px ${font}`;

            for (let i = 0; i < results.length; i++) {
                ctx.fillText(`${i + 1}.`, canvas.width - 708, 44 + i * 81);
            }

            const rulerEmojiPath = path.join(__dirname, '..', '..', 'images', 'ruler.png');
            const rulerEmoji = await loadImage(rulerEmojiPath);

            // Ruler Emojis
            for (let i = 0; i < results.length; i++) {
                ctx.drawImage(rulerEmoji, 699, 40 + 81 * i, 40, 40);
            }

            for (let c = 0; c < results.length; c++) {
                const { userId, size } = results[c];
                const user = await fetchUser(userId);

                // Avatar
                x = 104;
                y = 28 + 81 * c;
                width = 64;
                height = 64;
                borderRadius = 10;

                const pfp = user.displayAvatarURL({ extension: 'png', forceStatic: true });
                const avatar = await loadImage(pfp);

                ctx.save();
                border(x, y, width, height, borderRadius);
                ctx.clip();
                ctx.drawImage(avatar, x, y, width, height);
                ctx.restore();

                // Username
                ctx.textAlign = 'left';
                x = 189;
                y = 44 + 81 * c;
                ctx.fillText(shorten(user.displayName, 10), x, y);

                // Size
                ctx.textAlign = 'right';
                x = ctx.canvas.width - 112;
                ctx.fillText(size, x, y);
            }
        } else if (leaderboard === 'kisses') {
            const results = await kissSchema
                .find()
                .sort({
                    amount: -1
                })
                .limit(10);

            // Ranks
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillStyle = '#FFFFFF';
            ctx.font = `30px ${font}`;

            for (let i = 0; i < results.length; i++) {
                ctx.fillText(`${i + 1}.`, canvas.width - 708, 44 + i * 81);
            }

            const kissEmojiPath = path.join(__dirname, '..', '..', 'images', 'kiss.png');
            const kissEmoji = await loadImage(kissEmojiPath);

            // Kiss Emojis
            for (let i = 0; i < results.length; i++) {
                ctx.drawImage(kissEmoji, 699, 40 + 81 * i, 40, 40);
            }

            for (let c = 0; c < results.length; c++) {
                const { userId, amount } = results[c];
                const user = await fetchUser(userId);

                // Avatar
                x = 104;
                y = 28 + 81 * c;
                width = 64;
                height = 64;
                borderRadius = 10;

                const pfp = user.displayAvatarURL({ extension: 'png', forceStatic: true });
                const avatar = await loadImage(pfp);

                ctx.save();
                border(x, y, width, height, borderRadius);
                ctx.clip();
                ctx.drawImage(avatar, x, y, width, height);
                ctx.restore();

                // Username
                ctx.textAlign = 'left';
                x = 189;
                y = 44 + 81 * c;
                ctx.fillText(shorten(user.displayName, 10), x, y);

                // Kisses
                ctx.textAlign = 'right';
                x = ctx.canvas.width - 112;
                ctx.fillText(amount.toLocaleString(), x, y);
            }
        }

        const buffer = canvas.toBuffer('image/png');
        const attachment = new AttachmentBuilder(buffer, { name: 'leaderboard.png' });

        await interaction.editReply({ files: [attachment] });

        // Falls back to a placeholder if the user has been deleted
        async function fetchUser(userId) {
            try {
                return await interaction.client.users.fetch(userId);
            } catch {
                return {
                    displayName: 'Unknown User',
                    displayAvatarURL: () => 'https://cdn.discordapp.com/embed/avatars/0.png'
                };
            }
        }

        function border(x, y, w, h, r) {
            if (w < 2 * r) r = w / 2;
            if (h < 2 * r) r = h / 2;
            ctx.beginPath();
            ctx.moveTo(x + r, y);
            ctx.arcTo(x + w, y, x + w, y + h, r);
            ctx.arcTo(x + w, y + h, x, y + h, r);
            ctx.arcTo(x, y + h, x, y, r);
            ctx.arcTo(x, y, x + w, y, r);
            ctx.closePath();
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

        function shorten(text, len) {
            if (text.length <= len) return text;
            return text.substr(0, len).trim() + '...';
        }
    }
};
