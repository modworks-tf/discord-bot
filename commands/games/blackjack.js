const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('blackjack')
    .setDescription('Take your chances and test your skills at blackjack')
    .addIntegerOption(opt =>
        opt
            .setName('bet')
            .setDescription('The amount of coins you want to bet')
            .setMinValue(2)
            .setMaxValue(10000)
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'Games',
    cooldown: '30s',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const balance = await economy.getCoins(guildId, userId);
        let amount = interaction.options.getInteger('bet');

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

        const deck = createDeck();
        const playerHand = [];
        const dealerHand = [];

        playerHand.push(deck.pop(), deck.pop());
        dealerHand.push(deck.pop(), deck.pop());

        let playerScore = calculateScore(playerHand);
        let dealerScore = calculateScore(dealerHand);

        let win = null;
        let prize = amount;

        let state = '';

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('hit').setLabel('Hit').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('stand').setLabel('Stand').setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('dd')
                .setLabel(`Double Down (${prize.toLocaleString()})`)
                .setStyle(ButtonStyle.Primary)
        );

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Blackjack', iconURL: interaction.user.displayAvatarURL() })
            .setFields(
                {
                    name: `${interaction.client.user.username} (Dealer)`,
                    value: `Cards: ${formatCards(dealerHand, true)}\nTotal: \` ? \``
                },
                {
                    name: `${interaction.user.displayName} (Player)`,
                    value: `Cards: ${formatCards(
                        playerHand,
                        false
                    )}\nTotal: \` ${playerScore} \`\nWager: ${amount.toLocaleString()} ${coinsEmoji}`
                }
            )
            .setColor('#242429');

        if (playerScore === 21 && dealerScore === 21) {
            win = 'tie';
            state = 'Tie. You both got to 21!';
            return await endGame();
        } else if (playerScore === 21) {
            win = true;
            prize *= 2;
            state = 'Won. You got to 21!';
            return await endGame();
        } else if (dealerScore === 21) {
            win = false;
            prize *= -1;
            state = 'Lost. Dealer got to 21!';
            return await endGame();
        }

        const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

        const filter = async i => {
            if (i.user.id === userId) {
                await i.deferUpdate();
                return true;
            } else {
                await i.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
                return false;
            }
        };

        const collector = message.createMessageComponentCollector({ filter, idle: 30000 });

        collector.on('collect', async i => {
            const id = i.customId;

            if (id === 'dd') {
                amount *= 2;
                prize *= 2;
            }

            if (dealerScore < 17) {
                dealerHand.push(deck.pop());
                dealerScore = calculateScore(dealerHand);
            }

            if (dealerScore > 21) {
                win = true;
                state = 'Won. Dealer went over 21 and busted.';
                return await collector.stop();
            }

            if (dealerScore > 16 && id === 'stand') {
                if (dealerScore === 21) {
                    win = false;
                    prize *= -1;
                    state = 'Lost. Dealer got to 21!';
                    return await collector.stop();
                } else if (dealerScore > playerScore) {
                    win = false;
                    prize *= -1;
                    state = 'Lost. Dealer got a higher score than you.';
                } else if (dealerScore < playerScore) {
                    win = true;
                    state = 'Won. You got a higher score than the dealer.';
                } else {
                    win = 'tie';
                    prize = Math.floor(prize * 0.5);
                    state = 'Stalemate. Neither you or the dealer got to 21.';
                }

                return await collector.stop();
            }

            if (id === 'hit') {
                playerHand.push(deck.pop());
                playerScore = calculateScore(playerHand);
            } else if (id === 'dd') {
                playerHand.push(deck.pop());
                playerScore = calculateScore(playerHand);

                row.setComponents(
                    new ButtonBuilder().setCustomId('stand').setLabel('Stand').setStyle(ButtonStyle.Primary)
                );
            }

            if (playerScore === 21 && dealerScore === 21) {
                win = 'tie';
                state = 'Tie. You both got to 21!';
                return await collector.stop();
            } else if (dealerScore === 21) {
                win = false;
                prize *= -1;
                state = 'Lost. Dealer got to 21!';
                return await collector.stop();
            } else if (playerScore === 21) {
                win = true;
                prize *= 2;
                state = 'Won. You got to 21!';
                return await collector.stop();
            } else if (playerScore > 21) {
                win = false;
                prize *= -1;
                state = 'Lost. You went over 21 and busted.';
                return await collector.stop();
            }

            embed.setFields(
                {
                    name: `${interaction.client.user.username} (Dealer)`,
                    value: `Cards: ${formatCards(dealerHand, true)}\nTotal: \` ? \``
                },
                {
                    name: `${interaction.user.displayName} (Player)`,
                    value: `Cards: ${formatCards(
                        playerHand,
                        false
                    )}\nTotal: \` ${playerScore} \`\nWager: ${amount.toLocaleString()} ${coinsEmoji}`
                }
            );

            await interaction.editReply({ embeds: [embed], components: [row] });
        });

        collector.on('end', async collected => {
            if (collected.size === 0 || win === null) {
                await interaction.client.cooldown.get(this.data.name).delete(userId);
                await economy.addCoins(guildId, userId, -amount);

                return await interaction.editReply({
                    content: `${failed} You were too slow!`,
                    embeds: [],
                    components: []
                });
            }

            await endGame();
        });

        async function endGame() {
            embed
                .setDescription(`\`[ Result ]\`\n${state}\n\n\`[ Payout ]\`\n${prize.toLocaleString()} ${coinsEmoji}`)
                .setFields(
                    {
                        name: `${interaction.client.user.username} (Dealer)`,
                        value: `Cards: ${formatCards(dealerHand, false)}\nTotal: \` ${dealerScore} \``
                    },
                    {
                        name: `${interaction.user.displayName} (Player)`,
                        value: `Cards: ${formatCards(
                            playerHand,
                            false
                        )}\nTotal: \` ${playerScore} \`\nWager: ${amount.toLocaleString()} ${coinsEmoji}`
                    }
                );

            if (win === true) {
                embed.setColor('#00E09D');
            } else if (win === 'tie') {
                embed.setColor('#2f3136');
            } else {
                embed.setColor('#FF434F');
            }

            await economy.addCoins(guildId, userId, prize);

            if (interaction.replied) {
                await interaction.editReply({ embeds: [embed], components: [] });
            } else {
                await interaction.reply({ embeds: [embed], components: [] });
            }
        }

        function createDeck() {
            const suits = ['♠️', '♦️', '♥️', '♣️'];
            const values = ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'];
            const deck = [];

            for (const suit of suits) {
                for (const value of values) {
                    deck.push({ suit, value });
                }
            }

            // Fisher-Yates shuffle
            for (let i = deck.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [deck[i], deck[j]] = [deck[j], deck[i]];
            }

            return deck;
        }

        function calculateScore(hand) {
            let score = 0;
            let numAces = 0;

            for (const card of hand) {
                if (card.value === 'A') {
                    numAces += 1;
                } else if (['J', 'Q', 'K'].includes(card.value)) {
                    score += 10;
                } else {
                    score += card.value;
                }
            }

            for (let i = 0; i < numAces; i++) {
                if (score + 11 > 21) {
                    score += 1;
                } else {
                    score += 11;
                }
            }

            return score;
        }

        function formatCards(hand, hideLast) {
            const cards = [];

            for (const card of hand) {
                if (hideLast && hand[hand.length - 1] === card) {
                    cards.push(`\` ? \``);
                } else {
                    cards.push(`\`${card.suit} ${card.value}\``);
                }
            }

            return cards.join(' ');
        }
    }
};
