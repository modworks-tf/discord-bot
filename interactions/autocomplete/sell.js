const itemData = require('../../data/items');
const { findMatches } = require('../../util/match');

module.exports = {
    name: 'sell',
    async execute(interaction) {
        const allItems = itemData.filter(item => item.price.sell > 0);
        const itemNames = allItems.map(item => item.name);
        const focusedValue = interaction.options.getFocused();

        const suggestions = findMatches(focusedValue, itemNames);
        let results = [];

        for (const sug of suggestions) {
            const item = allItems.find(item => item.name === sug);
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
