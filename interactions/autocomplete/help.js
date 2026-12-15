const { findMatches } = require('../../util/match');

module.exports = {
    name: 'help',
    async execute(interaction) {
        const cmds = Object.values(Object.fromEntries(interaction.client.commands)).map(cmd => cmd.data.name);
        const focusedValue = interaction.options.getFocused();

        let results = findMatches(focusedValue, cmds);

        results = results
            .map(cmd => ({
                name: cmd,
                value: cmd
            }))
            .slice(0, 5);

        await interaction.respond(results);
    }
};
