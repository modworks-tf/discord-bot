const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const coinsEmoji = '<:coins:1109569162801582080>';

const data = new SlashCommandBuilder()
    .setName('highlow')
    .setDescription('Decide if the next number is higher/lower to a win prize')
    .addIntegerOption(opt =>
        opt
            .setName('bet')
            .setDescription('The amount of coins to bet')
            .setMinValue(1)
            .setMaxValue(10000)
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'Games',
    gambling: true,
    cooldown: '1m',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;

        const amount = interaction.options.getInteger('bet');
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

        const number = Math.floor(Math.random() * 100) + 1;
        const hint = Math.floor(Math.random() * 100) + 1;

        const embed = new EmbedBuilder()
            .setAuthor({ name: 'Higher or Lower', iconURL: interaction.user.displayAvatarURL() })
            .setDescription(
                `I have selected a random number between 1 and 100 \nIs the number _higher_ or _lower_ than **${hint}**?`
            )
            .setColor('#242429');

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('higher').setLabel('Higher').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('lower').setLabel('Lower').setStyle(ButtonStyle.Primary)
        );

        const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

        const note = `\nYour hint was **${hint}** and the hidden number was **${number}**`;
        embed.setDescription(null);

        const filter = async i => {
            if (i.user.id === userId) {
                await i.deferUpdate();
                return true;
            } else {
                await i.reply({ content: `${failed} You cannot use these buttons`, flags: MessageFlags.Ephemeral });
                return false;
            }
        };

        const collector = message.createMessageComponentCollector({ filter, time: 20000 });

        collector.on('collect', async i => {
            const id = i.customId;

            const percent = [];

            for (let i = 100; i >= 50; i--) {
                const num = new Array(101 - i).fill(i);
                percent.push(...num);
            }

            const rand = percent[Math.floor(Math.random() * percent.length)];
            const award = Math.ceil(amount * (rand / 100));

            if (id === 'higher' && number >= hint) {
                await economy.addCoins(guildId, userId, award);

                embed
                    .addFields(
                        { name: 'You win!', value: note },
                        { name: 'Prize', value: `${award.toLocaleString()} ${coinsEmoji}` }
                    )
                    .setColor('#00E09D');
            } else if (id === 'lower' && number <= hint) {
                await economy.addCoins(guildId, userId, award);

                embed
                    .addFields(
                        { name: 'You win!', value: note },
                        { name: 'Prize', value: `${award.toLocaleString()} ${coinsEmoji}` }
                    )
                    .setColor('#00E09D');
            } else {
                await economy.addCoins(guildId, userId, -amount);

                embed
                    .addFields(
                        { name: 'You lose!', value: note },
                        { name: 'Loss', value: `${award.toLocaleString()} ${coinsEmoji}` }
                    )
                    .setColor('#FF434F');
            }

            if (id === 'higher') {
                row.components[1].setStyle(ButtonStyle.Secondary);
            } else {
                row.components[0].setStyle(ButtonStyle.Secondary);
            }

            collector.stop();
        });

        collector.on('end', async collected => {
            row.components[0].setDisabled(true);
            row.components[1].setDisabled(true);

            if (collected.size === 0) {
                await economy.addCoins(guildId, userId, -amount);

                row.components[0].setStyle(ButtonStyle.Secondary);
                row.components[1].setStyle(ButtonStyle.Secondary);

                embed.addFields({ name: 'Too slow!', value: note });
                embed.setFooter({ text: 'This game has expired' });
                embed.setColor('#242429');
            }

            await interaction.editReply({ embeds: [embed], components: [row] });
        });
    }
};
