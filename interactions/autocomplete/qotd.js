const questionSchema = require('../../models/qotd');
const { findQuestionMatches } = require('../../util/match');

module.exports = {
    name: 'check',
    async execute(interaction) {
        const questions = await questionSchema.find();
        const questionNames = questions.map(q => q.content);
        const focusedValue = interaction.options.getFocused();

        if (!focusedValue) return;

        const suggestions = findQuestionMatches(focusedValue, questionNames);
        let results = [];

        for (const sug of suggestions) {
            const question = questions.find(q => q.content === sug);
            results.push(question);
        }

        results = results
            .map(q => ({
                name: q.content.length > 100 ? q.content.slice(0, 97) + '...' : q.content,
                value: q._id.toString()
            }))
            .slice(0, 10);

        await interaction.respond(results);
    }
};
