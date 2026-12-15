const cooldownSchema = require('../models/cooldown');

module.exports.removeCooldown = async (guildId, userId, name) => {
    const cooldown = await cooldownSchema.findOne({ guildId, userId, name });

    if (cooldown) {
        await cooldown.deleteOne();
    }
};

module.exports.addCooldown = async (guildId, userId, name, cooldown) => {
    await new cooldownSchema({ guildId, userId, name, cooldown }).save();
};

module.exports.getCooldown = async (guildId, userId, name) => {
    const result = await cooldownSchema.findOne({ guildId, userId, name });

    if (!result) return false;
    return true;
};
