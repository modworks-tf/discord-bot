const { SlashCommandBuilder, ActionRowBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('drench')
    .setDescription('Play a game of Drench! Drench the board with a single color to win the game');

module.exports = {
    data,
    category: 'Games',
    cooldown: '30s',
    async execute(interaction) {
        const user = interaction.user;
        let start = false;

        const K = 14;
        let colors = { green: '🟩', orange: '🟧', purple: '🟪', blue: '🟦', red: '🟥', yellow: '🟨' };

        class Square {
            constructor(x, y, color) {
                this.x = x;
                this.y = y;
                this.color = color;
            }
        }

        class Board {
            constructor(boardSize) {
                this.boardSize = boardSize;
                this.squares = new Array(boardSize);

                for (let i = 0; i < boardSize; i++) {
                    this.squares[i] = new Array(boardSize);
                }
            }

            setSquare(i, j, square) {
                this.squares[i][j] = square;
            }

            getSurroundingSquares(x, y) {
                const surround = [];
                const positions = [];

                positions.push([x - 1, y]); //up
                positions.push([x, y - 1]); //left
                positions.push([x, y + 1]); //right
                positions.push([x + 1, y]); //down

                positions.forEach(pos => {
                    const isInsideBoard =
                        pos[0] >= 0 && pos[0] < this.boardSize && pos[1] >= 0 && pos[1] < this.boardSize;
                    if (isInsideBoard) {
                        surround.push(this.squares[pos[0]][pos[1]]);
                    }
                });

                return surround;
            }
        }

        let board = buildBoard();

        let score = 30;
        let activeColor = null;

        let embed = new EmbedBuilder()
            .setTitle('Drench Game')
            .setFooter({ text: user.displayName, iconURL: user.displayAvatarURL() })
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('start').setLabel('Start').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('reset').setLabel('Reset').setStyle(ButtonStyle.Primary),
            new ButtonBuilder()
                .setCustomId('blind')
                .setLabel('Color Blind')
                .setEmoji('💀')
                .setStyle(ButtonStyle.Primary)
        );

        const message = await interaction.reply({ embeds: [drawBoard()], components: [row], fetchReply: true });

        const filter = async i => {
            if (i.user.id === user.id) {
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

            switch (id) {
                case 'start':
                    start = true;
                    break;
                case 'reset':
                    board = buildBoard();
                    embed = drawBoard();
                    break;
                case 'blind':
                    colors = {
                        skull: '💀',
                        fire: '🔥',
                        heart: '❤️',
                        laugh: '🤣',
                        cold: '🥶',
                        gun: '🔫'
                    };

                    row.components[2].setDisabled(true);
                    board = buildBoard();
                    embed = drawBoard();
                    break;
            }

            if (start) {
                return await collector.stop();
            }

            await interaction.editReply({ embeds: [embed], components: [row] });
        });

        collector.on('end', async collected => {
            if (collected.size === 0 || !start) {
                return await interaction.editReply({
                    content: `${failed} Game Over`,
                    embeds: [],
                    components: []
                });
            }

            const row2 = new ActionRowBuilder();
            const row3 = new ActionRowBuilder();

            const colorKeys = Object.keys(colors);
            const colorValues = Object.values(colors);

            for (let i = 1; i <= 6; i++) {
                if (i % 2 === 0) {
                    row2.addComponents(
                        new ButtonBuilder()
                            .setCustomId(colorKeys[i - 1])
                            .setEmoji(colorValues[i - 1])
                            .setStyle(ButtonStyle.Primary)
                    );
                } else {
                    row3.addComponents(
                        new ButtonBuilder()
                            .setCustomId(colorKeys[i - 1])
                            .setEmoji(colorValues[i - 1])
                            .setStyle(ButtonStyle.Primary)
                    );
                }
            }

            const message2 = await interaction.editReply({
                embeds: [embed],
                components: [row2, row3],
                fetchReply: true
            });

            const collector2 = message2.createMessageComponentCollector({ filter, idle: 30000 });

            collector2.on('collect', async i => {
                const id = i.customId;
                activeColor = colors[id];
                score -= 1;

                propagateColor(0, 0, activeColor);
                embed = drawBoard();

                if (endGame() || score === 0) {
                    return await collector2.stop();
                }

                board.squares.forEach(row => {
                    row.forEach(sq => {
                        sq.visited = false;
                    });
                });

                await interaction.editReply({ embeds: [embed], components: [row2, row3] });
            });

            collector2.on('end', async collected => {
                if (collected.size === 0) {
                    return await interaction.editReply({
                        content: `${failed} Game Over`,
                        embeds: [],
                        components: []
                    });
                }

                const won = endGame();

                embed.setTitle(won ? 'You did it!' : 'You failed!');
                embed.setDescription(`Your score: ${score}`);
                embed.setColor(won ? '#00E09D' : '#FF434F');

                await interaction.editReply({ embeds: [embed], components: [] });
            });
        });

        function buildBoard() {
            const colorArr = Object.values(colors);
            const board = new Board(K);

            board.squares.forEach((row, i) => {
                for (let j = 0; j < row.length; j++) {
                    const square = new Square(i, j, colorArr[Math.floor(Math.random() * colorArr.length)]);
                    board.setSquare(i, j, square);
                }
            });

            return board;
        }

        function drawBoard() {
            board.squares.forEach(row => {
                row.forEach(sq => {
                    sq.visited = false;
                });
            });

            let description = '';

            for (let i = 0; i < K; i++) {
                for (let j = 0; j < K; j++) {
                    description += board.squares[i][j].color;
                }
                description = description.trim() + '\n';
            }

            if (start) {
                embed.setDescription(`Score: ${score}\n\n${description.trim()}`);
            } else {
                embed.setDescription(`Score: ${score}\n\n👇 Start from here\n${description.trim()}`);
            }

            return embed;
        }

        function propagateColor(i, j, newColor) {
            let square = board.squares[i][j];
            let surround = board.getSurroundingSquares(square.x, square.y);

            square.visited = true;

            surround.forEach(sq => {
                if (!sq.visited && sq.color == square.color) {
                    propagateColor(sq.x, sq.y, newColor);
                }
            });

            square.color = newColor;
        }

        function endGame() {
            const firstItem = board.squares[0][0].color;
            for (let i = 0; i < K; i++) {
                for (let j = 0; j < K; j++) {
                    if (board.squares[i][j].color !== firstItem) {
                        return false;
                    }
                }
            }
            return true;
        }
    }
};
