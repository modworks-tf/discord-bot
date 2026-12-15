const { Schema, model, models } = require('mongoose');

const questionSchema = Schema({
    category: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    asked: {
        type: Number,
        required: true
    }
});

const name = 'qotds';
module.exports = models[name] || model(name, questionSchema);
