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
    appeal: {
        type: String,
        required: true
    },
    reviewed: {
        type: Boolean,
        default: false
    },
    reviewerId: {
        type: String,
        default: ''
    },
    success: {
        type: Boolean,
        default: false
    }
});

const name = 'banappeals';
module.exports = models[name] || model(name, applySchema);
