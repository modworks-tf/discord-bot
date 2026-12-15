const profileSchema = require('../models/profile');

module.exports.getCoins = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let coins = 0;

    if (result) {
        return result.coins;
    }

    const profile = await new profileSchema();

    profile.guildId = guildId;
    profile.userId = userId;

    await profile.save();

    return coins;
};

module.exports.addCoins = async (guildId, userId, coins) => {
    const updated = await profileSchema.findOneAndUpdate(
        {
            guildId,
            userId
        },
        {
            guildId,
            userId,
            $inc: {
                coins
            }
        },
        {
            upsert: true,
            returnDocument: 'after'
        }
    );

    return updated.coins;
};

module.exports.setCoins = async (guildId, userId, coins) => {
    const bal = await module.exports.getCoins(guildId, userId);
    await module.exports.addCoins(guildId, userId, -bal);
    const newBal = await module.exports.addCoins(guildId, userId, coins);
    return newBal;
};
