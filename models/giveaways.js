const { Schema, model, models } = require('mongoose');

const giveawaySchema = Schema({
	messageId: { type: String, required: true },
	channelId: { type: String, required: true },
	guildId: { type: String, required: true },
	authorId: { type: String, required: true },
	number: { type: Number, required: true },
	minLevel: { type: Number, required: true },
	startAt: { type: Number, required: true },
	endAt: { type: Number, required: true },
	ended: { type: Boolean, default: false },
	winnerCount: { type: Number, required: true },
	prize: { type: String, required: true },
	steamTrade: { type: Boolean, required: true },
	thumbnail: { type: String, default: undefined },
	entries: { type: [[String, String]], default: [] },
	winners: { type: [[String, Number]], default: [] },
	claimed: { type: [String], default: [] },
	rerolled: { type: [String], default: [] }, // Previous winners who lost the prize to a reroll
	embedColor: { type: String, required: true },
	embedColorEnd: { type: String, required: true },
});

const name = 'giveaways';
module.exports = models[name] || model(name, giveawaySchema);
