const { Schema, model, models } = require('mongoose');

const profileSchema = Schema(
    {
        guildId: {
            type: String,
            required: true
        },
        userId: {
            type: String,
            required: true
        },
        steamID64: {
            type: String,
            default: ''
        },
        tradeurl: {
            type: String,
            default: ''
        },
        coins: {
            type: Number,
            default: 0
        },
        bank: {
            amount: {
                type: Number,
                default: 0
            },
            max: {
                type: Number,
                default: 5000
            }
        },
        xp: {
            type: Number,
            default: 0
        },
        level: {
            type: Number,
            default: 1
        },
        boost: {
            type: Number,
            default: 0
        },
        items: {
            type: Object,
            default: {}
        },
        perks: {
            coffee: {
                active: {
                    type: Boolean,
                    default: false
                },
                duration: {
                    type: Number,
                    default: null
                },
                used: {
                    type: Number,
                    default: null
                }
            }
        },
        color: {
            type: String,
            default: '#242429'
        },
        role: {
            type: String,
            default: null
        }
    },
    { minimize: false }
);

const name = 'profiles';
module.exports = models[name] || model(name, profileSchema);
