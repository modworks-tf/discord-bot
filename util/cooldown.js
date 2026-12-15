const cooldownSchema = require('../models/cooldown');

module.exports.removeCooldown = async (guildId, userId, name) => {
    await cooldownSchema.updateOne({ guildId, userId, name }, { cooldown: 0 });
};

module.exports.addCooldown = async (guildId, userId, name, cooldown) => {
    await new cooldownSchema({ guildId, userId, name, cooldown }).save();
};

module.exports.getCooldown = async (guildId, userId, name) => {
    const result = await cooldownSchema.findOne({ guildId, userId, name });

    if (!result) return false;
    return true;
};
