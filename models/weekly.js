const { Schema, model, models } = require('mongoose');

const weeklySchema = Schema({
    userId: {
        type: String,
        required: true
    },
    claimed: {
        type: Boolean,
        default: false
    }
});

const name = 'weekly-rewards';
module.exports = models[name] || model(name, weeklySchema);
