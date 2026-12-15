const { Schema, model, models } = require('mongoose');

const guildSchema = Schema({
    _id: {
        type: String,
        required: true
    },
    targetId: {
        type: String,
        required: true
    }
});

const name = 'interactions';
module.exports = models[name] || model(name, guildSchema);
