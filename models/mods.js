const { Schema, model, models } = require('mongoose');

const modSchema = Schema({
    name: {
        type: String,
        required: true
    },
    link: {
        type: String,
        required: true
    }
});

const name = 'mods';
module.exports = models[name] || model(name, modSchema);
