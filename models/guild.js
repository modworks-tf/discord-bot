const { Schema, model, models } = require('mongoose');

const guildSchema = Schema({
    _id: {
        type: String,
        required: true
    },
    prefix: {
        type: String
    },
    amount: {
        type: Number,
        default: 0
    },
    total: {
        type: Number,
        default: 0
    },
    milestones: {
        type: Array,
        default: []
    }
});

const name = 'guild-data';
module.exports = models[name] || model(name, guildSchema);
