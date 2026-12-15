const messagesSchema = require('../models/messages');
const levels = require('../util/levels');
const { guildId: mancaveId } = require('../config');

module.exports = {
    name: 'messageCreate',
    async execute(message) {
        const guildId = message.guild.id;
        const userId = message.author.id;

        if (guildId !== mancaveId || message.author.bot) return;

        const now = Date.now();
        let messages = await messagesSchema.findOne({ guildId, userId });

        if (!messages) {
            messages = await new messagesSchema({ guildId, userId });
        }

        messages.amount += 1;

        if (now - messages.last > 60000) {
            const xp = Math.floor(Math.random() * (25 - 15 + 1) + 15);

            await levels.addXp(xp, message);
            messages.last = now;
        }

        await messages.save();
    }
};
