const { Schema, model, models } = require('mongoose');

const dailySchema = Schema({
    userId: {
        type: String,
        required: true
    },
    streak: {
        type: Number,
        default: 0
    },
    // Days since epoch (UTC)
    last: {
        type: Number,
        default: 0
    }
});

const name = 'daily-rewards';
module.exports = models[name] || model(name, dailySchema);
