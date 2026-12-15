const { EmbedBuilder } = require('discord.js');

const profileSchema = require('../models/profile');
const economy = require('./economy');

const channelId = '792103029494775838';

const tiers = [
    '808709068653854783',
    '808709200984408155',
    '808709254269632612',
    '808709277581574194',
    '808709296215818320',
    '808709323361353748',
    '808709366911860766',
    '808709410142289980',
    '808709484443992094',
    '808709519819145306'
];

const coinsEmoji = '<:coins:1109569162801582080>';
const xpEmoji = '<:sparkles:1112006985399947355>';

async function levelUp(level, interaction) {
    const guildId = interaction.guildId;
    const userId = interaction.member.id;

    const channel = interaction.guild.channels.cache.get(channelId);

    if (level % 5 === 0 && level <= 45) {
        const tier = level / 5 + 1;
        const reward = tier * 500;

        const oldRole = interaction.guild.roles.cache.get(tiers[tier - 2]);
        const newRole = interaction.guild.roles.cache.get(tiers[tier - 1]);

        await interaction.member.roles.remove(oldRole);
        await interaction.member.roles.add(newRole);
        await economy.addCoins(guildId, userId, reward);

        const embed = new EmbedBuilder()
            .setAuthor({ name: '🥇 Tier Up' })
            .setDescription(
                `${interaction.member} has advanced to tier **${tier}** \nReward: <@&${
                    tiers[tier - 1]
                }> role and ${reward.toLocaleString()} ${coinsEmoji}`
            )
            .setTimestamp()
            .setColor('#ffd000');

        channel.send({ embeds: [embed] });
    } else {
        const reward = level * 100;

        await economy.addCoins(guildId, userId, reward);

        const embed = new EmbedBuilder()
            .setTitle(`${xpEmoji} Level Up`)
            .setDescription(
                `${
                    interaction.member
                } has advanced to level \`${level}\` \n${reward.toLocaleString()} ${coinsEmoji} has been awarded`
            )
            .setTimestamp()
            .setColor('#242429');

        channel.send({ embeds: [embed] });
    }
}

module.exports.getLevel = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let level = 0;

    if (result) {
        return result.level;
    }

    const profile = await new profileSchema();

    profile.guildId = guildId;
    profile.userId = userId;

    await profile.save();

    return level;
};

module.exports.getXp = async (guildId, userId) => {
    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let xp = 0;

    if (result) {
        return (xp = result.xp);
    }

    const profile = await new profileSchema();

    profile.guildId = guildId;
    profile.userId = userId;

    await profile.save();

    return xp;
};

module.exports.addXp = async (xpToAdd, interaction) => {
    const guildId = interaction.guildId;
    const userId = interaction.member.id;

    const result = await profileSchema.findOne({
        guildId,
        userId
    });

    let profile = result;

    if (!result) {
        profile = await new profileSchema({ guildId, userId });
    }

    let { xp, level } = profile;
    xp += Math.round(xpToAdd * (profile.boost + 1));

    const needed = level ** 2 + 50 * level + 100;

    if (xp >= needed) {
        level++;
        xp -= needed;

        await levelUp(level, interaction);
    }

    await profileSchema.updateOne({ guildId, userId }, { xp, level });
};

module.exports.setLevel = async (level, interaction) => {
    const guildId = interaction.guildId;
    const userId = interaction.member.id;

    await profileSchema.findOneAndUpdate(
        {
            guildId,
            userId
        },
        {
            guildId,
            userId,
            $set: {
                level,
                xp: 0
            }
        },
        {
            upsert: true,
            returnDocument: 'after'
        }
    );

    await levelUp(level, interaction);
};
