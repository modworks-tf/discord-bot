const { Schema, model, models } = require('mongoose');

const currencySchema = Schema(
    {
        userId: {
            type: String,
            required: true
        },
        currencies: {
            type: Object,
            default: {}
        }
    },
    { minimize: false }
);

const name = 'currencies';
module.exports = models[name] || model(name, currencySchema);
