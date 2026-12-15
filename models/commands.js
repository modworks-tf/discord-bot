const { Schema, model, models } = require('mongoose');

const commandsSchema = Schema(
    {
        guildId: {
            type: String,
            required: true
        },
        userId: {
            type: String,
            required: true
        },
        commands: {
            type: Object,
            default: {}
        }
    },
    { minimize: false }
);

const name = 'commands';
module.exports = models[name] || model(name, commandsSchema);
