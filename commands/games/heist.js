const ms = require('ms');
const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const bankrobSchema = require('../../models/bankrob');

const cooldown = require('../../util/cooldown');
const items = require('../../util/items');
const economy = require('../../util/economy');
const bank = require('../../util/bank');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('heist')
    .setDescription('Robs the bank of a member. The more members that join the heist, the higher chance of success!')
    .addUserOption(opt => opt.setName('member').setDescription('The member of choice').setRequired(true));

module.exports = {
    data,
    category: 'Games',
    cooldown: '10m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const target = interaction.options.getUser('member');

        if (target === interaction.user || target.bot) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({ content: `${failed} Please mention a valid member`, flags: MessageFlags.Ephemeral });
        }

        const balance = await bank.getAmount(guildId, target.id);

        if (balance <= 0) {
            await cooldown.removeCooldown(guildId, userId, this.data.name);

            return await interaction.reply({
                content: `${failed} ${target.displayName} does not have any ${coinsEmoji} in their bank`,
                flags: MessageFlags.Ephemeral
            });
        }

        const inventory = await items.getItems(guildId, target.id);

        if (inventory['raccoon']) {
            await items.removeItems(guildId, target.id, 'raccoon', 1);

            return await interaction.reply(
                `${failed}🦝 ${target.displayName}'s raccoon bit your foot and they got away`
            );
        }

        const users = [userId];

        const percent = Math.floor(Math.random() * (40 - 10 + 1) + 10);
        const coins = Math.ceil((balance * percent) / 100);

        const wait = 60000;

        await bankrobSchema.updateOne(
            { guildId, userId: target.id },
            { guildId, userId: target.id },
            { upsert: true }
        );

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Bank Heist', iconURL: interaction.user.displayAvatarURL() })
            .setDescription(`${interaction.user} is going to try to bankrob ${target.displayName}, and needs help`)
            .addFields(
                {
                    name: 'Target',
                    value: `<@${target.id}>`,
                    inline: true
                },
                {
                    name: 'Prize',
                    value: `${coins.toLocaleString()} ${coinsEmoji}`,
                    inline: true
                }
            )
            .setFooter({ text: `Joined: ${users.length}/10 | Starts in ${ms(wait)}` })
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('join').setLabel('Join').setStyle(ButtonStyle.Primary)
        );

        const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

        const filter = async i => {
            if (i.user.id !== target.id) {
                await i.deferUpdate();
                return true;
            } else {
                await i.reply({ content: `${failed} You cannot join this heist`, flags: MessageFlags.Ephemeral });
                return false;
            }
        };

        const collector = message.createMessageComponentCollector({ filter, time: wait });

        collector.on('collect', async i => {
            if (users.includes(i.user.id)) {
                return await i.followUp({
                    content: `${failed} You have already joined ${interaction.user.displayName}'s heist`,
                    flags: MessageFlags.Ephemeral
                });
            }

            if (users.length >= 10) {
                return await i.followUp({
                    content: `${failed} ${interaction.user.displayName}'s heist is full`,
                    flags: MessageFlags.Ephemeral
                });
            }

            users.push(i.user.id);

            await i.followUp({
                content: `${success} You joined ${interaction.user.displayName}'s heist`,
                flags: MessageFlags.Ephemeral
            });

            embed.setFooter({ text: `Joined: ${users.length}/10 | Starts in ${ms(wait)}` });
            await interaction.editReply({ embeds: [embed], components: [row] });
        });

        collector.on('end', async () => {
            const chance = users.length / 20;

            if (Math.random() < chance) {
                await bank.addAmount(guildId, target.id, -coins);

                for (u of users) {
                    await economy.addCoins(guildId, u, Math.ceil(coins / users.length));
                }

                const sucessEmbed = new EmbedBuilder()
                    .setTitle(`${success} Success`)
                    .setDescription(`Stole ${coins.toLocaleString()} ${coinsEmoji} from ${target.displayName}'s bank`)
                    .addFields({ name: 'Users', value: users.map(u => `<@${u}>`).join(', ') })
                    .setColor('#00E09D');

                await interaction.editReply({ embeds: [sucessEmbed], components: [] });
            } else {
                const failEmbed = new EmbedBuilder()
                    .setTitle(`${failed} Failed`)
                    .setDescription(`${target.displayName} got away`)
                    .addFields({ name: 'Users', value: users.map(u => `<@${u}>`).join(', ') })
                    .setColor('#FF434F');

                await interaction.editReply({ embeds: [failEmbed], components: [] });
            }
        });
    }
};
