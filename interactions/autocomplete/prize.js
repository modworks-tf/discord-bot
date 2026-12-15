const giveawaySchema = require('../../models/giveaways');

module.exports = {
	name: 'prize',
	async execute(interaction) {
		const guildId = interaction.guildId;
		const userId = interaction.user.id;

		const giveaways = await giveawaySchema.find({ guildId });

		let results = [];

		for (let i = giveaways.length - 1; i >= 0; i--) {
			const givaway = giveaways[i].toObject();

			if (givaway.winners.length === givaway.claimed.length) continue;

			const winners = givaway.winners.map((entry) => entry[0]);

			if (winners.includes(userId)) {
				results.push({ name: givaway.prize, id: givaway.messageId });
			}
		}

		results = results.map((prize) => ({
			name: prize.name,
			value: prize.id,
		}));

		await interaction.respond(results);
	},
};
