const { findMatches } = require('../../util/match');
const notifSchema = require('../../models/notifs');

module.exports = {
    name: 'remove',
    async execute(interaction) {
        const schemas = await notifSchema.find();

        const ytNames = schemas.map(s => s.name);
        const ytIds = schemas.map(s => s.id);
        const focusedValue = interaction.options.getFocused();

        let results = findMatches(focusedValue, ytNames);

        results = results
            .map(e => ({
                name: ytNames[ytNames.indexOf(e)],
                value: ytIds[ytNames.indexOf(e)]
            }))
            .slice(0, 5);

        await interaction.respond(results);
    }
};
