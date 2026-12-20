const ms = require('ms');
const { Collection, MessageFlags } = require('discord.js');

const levels = require('../util/levels');

const profileSchema = require('../models/profile');
const cooldownSchema = require('../models/cooldown');
const gambleSchema = require('../models/gamble');
const commandsSchema = require('../models/commands');
const usagesSchema = require('../models/usages');

const failed = '<:failed:1109558702740078654>';

module.exports = {
    name: 'interactionCreate',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        if (interaction.isButton()) {
            let customId = interaction.customId;
            if (customId.includes('_')) {
                customId = customId.split('_')[0];
            }

            const button = interaction.client.button.get(customId);

            try {
                return await button?.execute(interaction);
            } catch (error) {
                console.error(error);
                return;
            }
        }

        if (interaction.isStringSelectMenu()) {
            const selectMenu = interaction.client.select.get(interaction.customId);

            try {
                return await selectMenu.execute(interaction);
            } catch (error) {
                console.error(error);
                return;
            }
        }

        if (interaction.isModalSubmit()) {
            const modal = interaction.client.modal.get(interaction.customId);

            try {
                return await modal.execute(interaction);
            } catch (error) {
                console.error(error);
                return;
            }
        }

        const command = await interaction.client.commands.get(interaction.commandName);
        if (!command) return;

        if (!interaction.inGuild()) {
            try {
                return await command.execute(interaction);
            } catch (error) {
                console.error(error);
                return await interaction.reply({
                    content: `${failed} There was an error while executing this command`,
                    flags: MessageFlags.Ephemeral
                });
            }
        }

        if (interaction.isAutocomplete()) {
            let autocomplete = interaction.client.autocomplete.get(command.data.name);

            if (interaction.options.getSubcommand(false)) {
                autocomplete = interaction.client.autocomplete.get(interaction.options.getSubcommand());
            }

            try {
                return await autocomplete.execute(interaction);
            } catch (error) {
                return console.error(error);
            }
        }

        if (!interaction.isChatInputCommand()) return;

        const level = await levels.getLevel(guildId, userId);
        const tier = Math.floor(level / 5) + 1;

        if (command?.tier > tier) {
            return await interaction.reply({
                content: `${failed} You must be tier ${command.tier} to use this command`,
                flags: MessageFlags.Ephemeral
            });
        }

        let profile = await profileSchema.findOne({ guildId, userId });
        let cooldownAmount = command?.cooldown ? ms(command.cooldown) : 0;

        const now = Date.now();
        const days = Math.floor(now / 1000 / 60 / 60 / 24);

        if (!profile) {
            profile = await new profileSchema({ guildId, userId }).save();
        }

        if (profile.perks.coffee.active) {
            if (profile.perks.coffee.used + profile.perks.coffee.duration > now) {
                cooldownAmount *= 0.85;
            } else {
                profile.perks.coffee.active = false;

                await profile.save();
            }
        }

        if (cooldownAmount > 300000) {
            const result = await cooldownSchema.findOne({
                guildId,
                userId,
                name: command.data.name
            });

            if (result) {
                const then = new Date(result.updatedAt).getTime();
                const timeLeft = result.cooldown - Math.abs(now - then);

                if (now < then + result.cooldown) {
                    return await interaction.reply({
                        content: `${failed} Please wait ${ms(timeLeft)} before trying again`,
                        flags: MessageFlags.Ephemeral
                    });
                }
            }

            await cooldownSchema.updateOne(
                { guildId, userId, name: command.data.name },
                { cooldown: cooldownAmount },
                { upsert: true }
            );
        } else {
            if (!interaction.client.cooldown.has(command.data.name)) {
                interaction.client.cooldown.set(command.data.name, new Collection());
            }

            const timestamps = interaction.client.cooldown.get(command.data.name);

            if (timestamps.has(userId)) {
                const expirationTime = timestamps.get(userId) + cooldownAmount;

                if (now < expirationTime) {
                    const timeLeft = expirationTime - now;

                    return await interaction.reply({
                        content: `${failed} Please wait ${ms(timeLeft)} before trying again`,
                        flags: MessageFlags.Ephemeral
                    });
                }
            } else {
                timestamps.set(userId, now);
                setTimeout(async () => await timestamps.delete(userId), cooldownAmount);
            }

            if (command?.gambling) {
                const result = await gambleSchema.findOne({ guildId, userId });

                if (result) {
                    if (result.last !== days) {
                        result.times = 0;
                        result.last = days;
                    }

                    if (result.times === 15) {
                        return await interaction.reply(`${failed} You cannot gamble more today`);
                    }

                    result.times++;
                    await result.save();
                } else {
                    await new gambleSchema({ guildId, userId, last: days }).save();
                }
            }
        }

        let usages = await usagesSchema.findOne({ guildId });

        if (!usages) {
            usages = await new usagesSchema({ guildId }).save();
        }

        const usagesObj = usages.toObject();

        if (!usagesObj.days[days]) {
            usagesObj.days[days] = [];
        }

        const usageIndex = usages.days[days]?.includes(command.data.name)
            ? usages.days[days].indexOf(command.data.name)
            : usages.days[days]?.length
            ? usages.days[days].length
            : 0;

        usagesObj.days[days][usageIndex] = command.data.name;
        usagesObj.days[days][usageIndex + 1] = (usagesObj.days[days][usageIndex + 1] || 0) + 1;

        await commandsSchema.updateOne(
            { guildId, userId },
            { $inc: { [`commands.${command.data.name}`]: 1 } },
            { upsert: true }
        );
        await usagesSchema.updateOne({ guildId }, { $set: { [`days.${days}`]: usagesObj.days[days] } });

        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(error);
            const content = `${failed} There was an error while executing this command`;

            try {
                if (interaction.deferred || interaction.replied) {
                    await interaction.editReply({ content, embeds: [], files: [] });
                } else {
                    await interaction.reply({ content, flags: MessageFlags.Ephemeral });
                }
            } catch (replyError) {
                console.error(replyError);
            }
        }
    }
};
