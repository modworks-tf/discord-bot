const profileSchema = require('../models/profile');

module.exports.getAmount = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let amount = 0;

    if (result) {
        return result.bank.amount;
    }

    const profile = await new profileSchema();

    profile.guildId = guildId;
    profile.userId = userId;

    await profile.save();

    return amount;
};

module.exports.getMax = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let max = 0;

    if (result) {
        return result.bank.max;
    }

    const profile = await new profileSchema();

    profile.guildId = guildId;
    profile.userId = userId;

    await profile.save();

    return max;
};

module.exports.addAmount = async (guildId, userId, amount) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    result.bank.amount += amount;

    await result.save();

    return result.bank.amount;
};
