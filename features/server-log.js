const { setTimeout: wait } = require('node:timers/promises');
const ms = require('ms');
const { EmbedBuilder, AuditLogEvent, userMention } = require('discord.js');
const { guildId } = require('../config');

const voiceStateSchema = require('../models/voicestates');

const logChannelId = '828638896223944704';
const modChannelId = '1099426918027235418';

const greenShareEmoji = '<:green_share:1146460194868572201>';
const redShareEmoji = '<:red_share:1146460209280196648>';
const vcJoinEmoji = '<:vcjoin:1150467176143278110>';
const vcLeaveEmoji = '<:vcleave:1150467193457360996>';

const kickMaxAge = 10000;

async function findRecentKick(member) {
    // audit log kan bli oppdatert litt senere
    await wait(1000);

    try {
        const auditLogs = await member.guild.fetchAuditLogs({
            type: AuditLogEvent.MemberKick,
            limit: 5
        });

        return auditLogs.entries.find(
            entry => entry.targetId === member.id && Date.now() - entry.createdTimestamp < kickMaxAge
        );
    } catch (error) {
        console.error(`Could not fetch audit logs - ${error}`);
    }
}

function validate(member) {
    if (!member || member?.guild.id !== guildId) return false;
    else return true;
}

module.exports = async client => {
    const logChannel = await client.channels.cache.get(logChannelId);
    const modChannel = await client.channels.cache.get(modChannelId);

    client.on('guildMemberAdd', member => {
        if (!validate(member)) return;

        const now = Date.now();
        const then = member.user.createdTimestamp;

        const embed = new EmbedBuilder()
            .setTitle(`${greenShareEmoji} Member Joined`)
            .setDescription(
                `${member.user} joined <t:${Math.ceil(now / 1000)}:T>\nTheir account was created <t:${Math.ceil(
                    then / 1000
                )}:R>`
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `ID: ${member.id}` })
            .setColor('#5CFF9D');

        logChannel.send({ embeds: [embed] });
    });

    client.on('guildMemberRemove', async member => {
        if (!validate(member)) return;

        const leftAt = Date.now();
        const kick = await findRecentKick(member);

        if (kick) {
            const { executor, reason } = kick;

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Member Kicked', iconURL: member.user.displayAvatarURL() })
                .setDescription(`${member} ${member.user.username}`)
                .addFields(
                    { name: 'Reason', value: reason || 'Unspecified', inline: true },
                    { name: 'Executor', value: `${executor}`, inline: true }
                )
                .setFooter({ text: `ID: ${member.id}` })
                .setTimestamp()
                .setColor('#F79554');

            return modChannel.send({ embeds: [embed] });
        }

        const embed = new EmbedBuilder()
            .setTitle(`${redShareEmoji} Member Left`)
            .setDescription(`${member.user} left <t:${Math.ceil(leftAt / 1000)}:T>`)
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `ID: ${member.id}` })
            .setColor('#FF5C5C');

        logChannel.send({ embeds: [embed] });
    });

    client.on('guildBanAdd', async ban => {
        if (ban.guild.id !== guildId) return;

        if (ban.partial) {
            ban = await ban.fetch();
        }

        const { user, reason } = ban;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Member Banned', iconURL: user.displayAvatarURL() })
            .setDescription(`${user} ${user.username}`)
            .addFields({ name: 'Reason', value: reason || 'Unspecified' })
            .setFooter({ text: `ID: ${user.id}` })
            .setTimestamp()
            .setColor('#FF5C5C');

        modChannel.send({ embeds: [embed] });
    });

    client.on('guildBanRemove', unban => {
        if (unban.guild.id !== guildId) return;

        const { user } = unban;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Member Unbanned', iconURL: user.displayAvatarURL() })
            .setDescription(`${user} ${user.username}`)
            .setFooter({ text: `ID: ${user.id}` })
            .setTimestamp()
            .setColor('#5CFF9D');

        modChannel.send({ embeds: [embed] });
    });

    client.on('guildMemberWarn', async (member, warning) => {
        if (!validate(member)) return;

        if (member.partial) {
            member = await member.fetch();
        }

        const { time, author, reason } = warning;

        const embed = new EmbedBuilder()
            .setAuthor({ name: `Member Warned #${time}`, iconURL: member.user.displayAvatarURL() })
            .setDescription(`${member} ${member.user.username}`)
            .addFields(
                { name: 'Reason', value: reason, inline: true },
                { name: 'Moderator', value: userMention(author), inline: true }
            )
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp()
            .setColor('#F79554');

        modChannel.send({ embeds: [embed] });

        try {
            await member.send({ content: `${member}, you have been warned`, embeds: [embed] });
        } catch (error) {
            console.error(error);
        }
    });

    client.on('guildMemberWarnRemove', async (member, warning) => {
        if (!validate(member)) return;

        if (member.partial) {
            member = await member.fetch();
        }

        const { timestamp, time, author, reason } = warning;

        const embed = new EmbedBuilder()
            .setAuthor({ name: `Warning Removed`, iconURL: member.user.displayAvatarURL() })
            .setDescription(`${member} ${member.user.username}`)
            .addFields({
                name: `Case #${time}`,
                value: `Reason: ${reason}\nDate: ${new Date(timestamp).toLocaleDateString()}\nModerator: ${userMention(
                    author
                )}`
            })
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp()
            .setColor('#F79554');

        modChannel.send({ embeds: [embed] });
    });

    client.on('mute', async (member, duration, reason) => {
        if (!validate(member)) return;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Member Muted', iconURL: member.user.displayAvatarURL() })
            .setDescription(`${member} ${member.user.username}`)
            .addFields(
                {
                    name: 'Duration',
                    value: ms(duration, { long: true })
                },
                {
                    name: 'Reason',
                    value: reason
                }
            )
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp()
            .setColor('#FFDC5C');

        modChannel.send({ embeds: [embed] });

        try {
            await member.send({ content: `${member}, you have been set on timeout`, embeds: [embed] });
        } catch (error) {
            console.error(error);
        }
    });

    client.on('roleDelete', async role => {
        if (role.guild.id !== guildId) return;

        const { name, id } = role;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Role Deleted', iconURL: client.user.displayAvatarURL() })
            .addFields({ name: 'Name', value: name })
            .setFooter({ text: `ID: ${id}` })
            .setTimestamp()
            .setColor('#429aff');

        logChannel.send({ embeds: [embed] });
    });

    client.on('channelDelete', guildChannel => {
        if (guildChannel.guildId !== guildId) return;

        if (!guildChannel) return;

        const { type, id, name } = guildChannel;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Channel Deleted', iconURL: client.user.displayAvatarURL() })
            .setDescription(`Name: \`${name}\` \nType: \`${type}\``)
            .setFooter({ text: `ID: ${id}` })
            .setTimestamp()
            .setColor('#429aff');

        logChannel.send({ embeds: [embed] });
    });

    client.on('voiceStateUpdate', async (oldState, newState) => {
        if (oldState.member.guild.id !== guildId) return;

        let user;
        let description;
        let title;

        if (!oldState.channel && newState.channel) {
            user = newState.member.user;
            title = `${vcJoinEmoji} Member Joined VC`;
            description = `${user} joined ${newState.channel} at <t:${Math.ceil(Date.now() / 1000)}:T>`;

            await voiceStateSchema.findOneAndUpdate(
                { userId: user.id, guildId: newState.guild.id },
                { userId: user.id, guildId: newState.guild.id, channelId: newState.channelId, joined: Date.now() },
                { upsert: true }
            );
        } else if (oldState.channel && !newState.channel) {
            user = oldState.member.user;
            title = `${vcLeaveEmoji} Member Left VC`;
            description = `${user} left ${oldState.channel} at <t:${Math.ceil(Date.now() / 1000)}:T>`;

            const voiceState = await voiceStateSchema.findOne({ userId: user.id, guildId: oldState.guild.id });

            if (voiceState) {
                description += `\nThey left after ${ms(Date.now() - voiceState.joined, { long: true })}`;
            }
        } else return;

        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(description)
            .setThumbnail(user.displayAvatarURL())
            .setFooter({ text: `ID: ${user.id}` })
            .setColor('#242429');

        logChannel.send({ embeds: [embed] });
    });
};
