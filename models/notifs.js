const { Schema, model, models, SchemaTypes } = require('mongoose');

const notifSchema = Schema({
    id: {
        type: String,
        required: true
    },
    name: {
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
    latest: {
        type: [String],
        default: []
    },
    pingRoleId: SchemaTypes.Mixed
});

const name = 'notifications';
module.exports = models[name] || model(name, notifSchema);
