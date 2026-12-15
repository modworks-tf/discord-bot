const { Schema, model, models } = require('mongoose');

const ppSchema = Schema({
    userId: {
        type: String,
        required: true
    },
    longest: {
        type: Number,
        required: true
    },
    size: {
        type: String,
        required: true
    }
});

const name = 'pps';
module.exports = models[name] || model(name, ppSchema);
