const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const economy = require('../../util/economy');

const sleep = ms => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const slots = '<a:slots:1109565080326119524>';
const border = '---------------------';
const L = '<a:lemon:1109564950655025162>';
const W = '<a:watermelon:1109564708438147122>';
const G = '<a:grapes:1109564843998068937>';
const M = '<a:money:1109564651085242480>';
const C = '<a:cookie:1109564779800047739>';
const CH = '<a:cherry:1109563628098703432>';
const GE = '<a:gem:1109563699083087952>';
const S = '<a:7_:1109563569172918303>';

const data = new SlashCommandBuilder()
    .setName('slots')
    .setDescription('Try your luck at the slot machine!')
    .addSubcommand(cmd =>
        cmd
            .setName('bet')
            .setDescription('Bets on the slot machine')
            .addIntegerOption(opt =>
                opt
                    .setName('amount')
                    .setDescription('The amount of coins to bet')
                    .setMinValue(1)
                    .setMaxValue(10000)
                    .setRequired(true)
            )
    )
    .addSubcommand(cmd => cmd.setName('help').setDescription('Views the help menu for the slot machine'));

module.exports = {
    data,
    category: 'Games',
    gambling: true,
    cooldown: '1m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const slot = [];

        const symbols = [L, W, G, M, C, CH, GE, S];
        const doubles = {};

        doubles[L] = 0.5;
        doubles[W] = 1;
        doubles[G] = 1.5;
        doubles[M] = 2;
        doubles[C] = 2.5;
        doubles[CH] = 3;
        doubles[GE] = 3.5;
        doubles[S] = 4;

        const triples = {};

        triples[L] = 1;
        triples[W] = 2;
        triples[G] = 3;
        triples[M] = 4;
        triples[C] = 5;
        triples[CH] = 6;
        triples[GE] = 7;
        triples[S] = 8;

        const command = interaction.options.getSubcommand();

        if (command === 'help') {
            let text = '';

            for (s of symbols) {
                text += `${s}${s}❔ — **${doubles[s]}x**\n`;
            }

            for (s of symbols) {
                text += `${s}${s}${s} — **${triples[s]}x**\n`;
            }

            const embed = new EmbedBuilder()
                .setAuthor({ name: 'Slot Machine' })
                .setDescription(text)
                .setFooter({ text: `/slots bet` })
                .setColor('#242429');

            return await interaction.reply({ embeds: [embed] });
        }

        const amount = interaction.options.getInteger('amount');
        const balance = await economy.getCoins(guildId, userId);

        if (!balance || balance <= 0) {
            return await interaction.reply({
                content: `${failed} You either have null or a negative amount of ${coinsEmoji}`,
                flags: MessageFlags.Ephemeral
            });
        }

        if (balance < amount) {
            return await interaction.reply({
                content: `${failed} You do not have enough ${coinsEmoji} for that`,
                flags: MessageFlags.Ephemeral
            });
        }

        const randomSlots = new Array(3);
        randomSlots.fill(slots);

        const embed = new EmbedBuilder()
            .setTitle(
                `${slots} Slots | User: ${interaction.user.displayName} | Bet: ${parseInt(
                    amount
                ).toLocaleString()} ${coinsEmoji}`
            )
            .setDescription(`**${border}\n| ${randomSlots.join(' | ')} |\n${border}\n--- SPINNING ---**`)
            .setColor('#fce3b7');

        await interaction.reply({ embeds: [embed] });

        for (let i = 0; i < 3; i++) {
            await sleep(1666);

            slot.push(symbols[Math.floor(Math.random() * symbols.length)]);
            randomSlots[i] = slot[i];

            embed.setDescription(`**${border}\n| ${randomSlots.join(' | ')} |\n${border}\n--- SPINNING ---**`);
            await interaction.editReply({ embeds: [embed] });
        }

        const doublesWin = slot[0] === slot[1] || slot[1] === slot[2] || slot[0] === slot[2];
        const triplesWin = slot[0] === slot[1] && slot[0] === slot[2];

        const doublesProfit = Math.floor(amount * doubles[slot[slot[0] === slot[2] ? 0 : 1]]);
        const triplesProfit = Math.floor(amount * triples[slot[0]]);

        if (triplesWin) {
            const newBalance = await economy.addCoins(guildId, userId, triplesProfit);

            embed
                .setDescription(`**${border}\n| ${randomSlots.join(' | ')} |\n${border}\n--- YOU WON ---**`)
                .addFields(
                    {
                        name: 'Profit',
                        value: `**${triplesProfit.toLocaleString()}** ${coinsEmoji}`,
                        inline: true
                    },
                    {
                        name: 'Balance',
                        value: `You have ${newBalance.toLocaleString()} ${coinsEmoji}`,
                        inline: true
                    }
                )
                .setColor('#00E09D');

            await interaction.editReply({ embeds: [embed] });
        } else if (doublesWin) {
            const newBalance = await economy.addCoins(guildId, userId, doublesProfit);

            embed
                .setDescription(`**${border}\n| ${randomSlots.join(' | ')} |\n${border}\n--- YOU WON ---**`)
                .addFields(
                    {
                        name: 'Profit',
                        value: `**${doublesProfit.toLocaleString()}** ${coinsEmoji}`,
                        inline: true
                    },
                    {
                        name: 'Balance',
                        value: `You have ${newBalance.toLocaleString()} ${coinsEmoji}`,
                        inline: true
                    }
                )
                .setColor('#00E09D');

            await interaction.editReply({ embeds: [embed] });
        } else {
            const newBalance = await economy.addCoins(guildId, userId, amount * -1);

            embed
                .setDescription(`**${border}\n| ${randomSlots.join(' | ')} |\n${border}\n--- YOU LOSE ---**`)
                .addFields(
                    {
                        name: 'Profit',
                        value: `**${(amount * -1).toLocaleString()}** ${coinsEmoji}`,
                        inline: true
                    },
                    {
                        name: 'Coins',
                        value: `You have ${newBalance.toLocaleString()} ${coinsEmoji}`,
                        inline: true
                    }
                )
                .setColor('#FF434F');

            await interaction.editReply({ embeds: [embed] });
        }
    }
};
