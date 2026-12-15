const { Schema, model, models } = require('mongoose');

const usagesSchema = Schema(
    {
        guildId: {
            type: String,
            required: true
        },
        days: {
            type: Object,
            default: {}
        }
    },
    { minimize: false }
);

const name = 'usages';
module.exports = models[name] || model(name, usagesSchema);
