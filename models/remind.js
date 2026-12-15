const { Schema, model, models } = require('mongoose');

const remindSchema = Schema({
    userId: {
        type: String,
        required: true
    },
    title: {
        type: String,
        default: ''
    },
    time: {
        type: Number,
        default: 0
    }
});

const name = 'reminder';
module.exports = models[name] || model(name, remindSchema);
