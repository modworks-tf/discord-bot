const { Schema, model, models } = require('mongoose');

const warnSchema = Schema({
    guildId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    warnings: {
        type: [Object],
        required: true
    }
});

const name = 'warnings';
module.exports = models[name] || model(name, warnSchema);
