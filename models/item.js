const { Schema, model, models } = require('mongoose');

const guildSchema = Schema({
    name: {
        type: String,
        required: true
    },
    _id: {
        type: String,
        required: true
    },
    emoji: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    quality: String,
    chance: Number,
    limited: Boolean,
    use: Boolean,
    duration: Number,
    price: {
        buy: {
            type: Number,
            required: true
        },
        sell: {
            type: Number,
            required: true
        }
    },
    tier: Number,
    max: Number
});

const name = 'items';
module.exports = models[name] || model(name, guildSchema);
