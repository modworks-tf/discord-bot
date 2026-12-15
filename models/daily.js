const { Schema, model, models } = require('mongoose');

const date = new Date();
const days = Math.floor(date / 8.64e7);

const dailySchema = Schema({
    userId: {
        type: String,
        required: true
    },
    claimed: {
        type: Boolean,
        default: false
    },
    streak: {
        type: Number,
        default: 0
    },
    last: {
        type: Number,
        default: days
    }
});

const name = 'daily-rewards';
module.exports = models[name] || model(name, dailySchema);
