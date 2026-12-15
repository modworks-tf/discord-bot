const { Schema, model, models } = require('mongoose');

const cooldownSchema = Schema(
    {
        guildId: {
            type: String,
            required: true
        },
        userId: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        cooldown: {
            type: Number,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const name = 'cooldowns';
module.exports = models[name] || model(name, cooldownSchema);
