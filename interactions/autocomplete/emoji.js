const { findMatches } = require('../../util/match');

module.exports = {
    name: 'emoji',
    async execute(interaction) {
        const emojiNames = interaction.client.emojis.cache.map(e => e.name);
        const emojiIds = interaction.client.emojis.cache.map(e => e.id);
        const focusedValue = interaction.options.getFocused();

        let results = findMatches(focusedValue, emojiNames);

        results = results
            .map(e => ({
                name: emojiNames[emojiNames.indexOf(e)],
                value: emojiIds[emojiNames.indexOf(e)]
            }))
            .slice(0, 5);

        await interaction.respond(results);
    }
};
