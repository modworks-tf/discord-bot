const { Schema, model, models } = require('mongoose');

const messagesSchema = Schema({
    guildId: {
        type: String,
        required: true
    },
    userId: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        default: 0
    },
    last: {
        type: Number,
        default: Date.now()
    }
});

const name = 'messages';
module.exports = models[name] || model(name, messagesSchema);
