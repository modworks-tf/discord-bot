const { Schema, model, models } = require('mongoose');

const birthdaySchema = Schema({
    userId: {
        type: String,
        required: true
    },
    day: {
        type: Number,
        required: true
    },
    month: {
        type: Number,
        required: true
    },
    last: {
        type: Number,
        default: 0
    }
});

const name = 'birthdays';
module.exports = models[name] || model(name, birthdaySchema);
