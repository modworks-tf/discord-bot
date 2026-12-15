const { Schema, model, models } = require('mongoose');

const weeklySchema = Schema({
    userId: {
        type: String,
        required: true
    },
    // Weeks since epoch (UTC)
    last: {
        type: Number,
        default: 0
    }
});

const name = 'weekly-rewards';
module.exports = models[name] || model(name, weeklySchema);
