const { Schema, model, models } = require('mongoose');

const gambleSchema = Schema({
    guildId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    times: {
        type: Number,
        default: 1
    },
    // Days since epoch (UTC)
    last: {
        type: Number,
        default: 0
    }
});

const name = 'gambles';
module.exports = models[name] || model(name, gambleSchema);
