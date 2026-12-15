const itemData = require('../../data/items');
const { findMatches } = require('../../util/match');

module.exports = {
    name: 'item',
    async execute(interaction) {
        const itemNames = itemData.map(item => item.name);
        const focusedValue = interaction.options.getFocused();

        const suggestions = findMatches(focusedValue, itemNames);
        let results = [];

        for (const sug of suggestions) {
            const item = itemData.find(item => item.name === sug);
            results.push(item);
        }

        results = results
            .map(item => ({
                name: item.name,
                value: item.id
            }))
            .slice(0, 5);

        await interaction.respond(results);
    }
};
