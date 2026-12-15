const { Schema, model, models } = require('mongoose');

const cryptoSchema = Schema({
    id: {
        type: String,
        default: null
    },
    name: {
        type: String,
        default: null
    },
    price: {
        type: Number,
        default: 0
    },
    updatedAt: {
        type: Number,
        default: 0
    }
});

const name = 'cryptos';
module.exports = models[name] || model(name, cryptoSchema);
