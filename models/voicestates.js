const { Schema, model, models } = require('mongoose');

const voiceStateSchema = Schema({
    userId: {
        type: String,
        required: true
    },
    guildId: {
        type: String,
        required: true
    },
    channelId: {
        type: String,
        required: true
    },
    joined: {
        type: Number,
        default: 0
    }
});

const name = 'voicestates';
module.exports = models[name] || model(name, voiceStateSchema);
