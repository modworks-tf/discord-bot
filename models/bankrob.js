const { Schema, model, models } = require('mongoose');

const bankrobSchema = Schema(
    {
        guildId: {
            type: String,
            required: true
        },
        userId: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const name = 'bankrobs';
module.exports = models[name] || model(name, bankrobSchema);
