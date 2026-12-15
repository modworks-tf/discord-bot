const { Schema, model, models } = require('mongoose');

const applySchema = Schema({
    guildId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    last: {
        type: Number,
        default: Date.now()
    }
});

const name = 'applications';
module.exports = models[name] || model(name, applySchema);
