const { Schema, model, models } = require('mongoose');

const kissSchema = Schema({
    userId: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        default: 0
    }
});

const name = 'kisses';
module.exports = models[name] || model(name, kissSchema);
