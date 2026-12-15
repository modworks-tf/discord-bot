const profileSchema = require('../models/profile');

module.exports.getItems = async (guildId, userId) => {
    let result = await profileSchema.findOne({
        guildId,
        userId
    });

    if (!result) {
        result = await new profileSchema({ guildId, userId }).save();
    }

    return result.items;
};

module.exports.addItems = async (guildId, userId, item, amount) => {
    let result = await profileSchema.findOne({ guildId, userId });

    if (!result) {
        result = await new profileSchema({ guildId, userId }).save();
    }

    const obj = result.toObject();

    obj.items[item] = (obj.items[item] || 0) + amount;
    await profileSchema.updateOne({ guildId, userId }, { $set: { items: obj.items } });

    return obj.items;
};

module.exports.removeItems = async (guildId, userId, item, amount) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    const obj = result.toObject();
    obj.items[item] -= amount;

    if (obj.items[item] <= 0) {
        delete obj.items[item];
    }

    await profileSchema.updateOne({ guildId, userId }, { $set: { items: obj.items } });

    return obj.items;
};
