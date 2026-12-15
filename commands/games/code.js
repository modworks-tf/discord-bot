const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const javascript = require('../../data/javascript');
const python = require('../../data/python');

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
    .setName('code')
    .setDescription('Solve a code-puzzle and get rewarded')
    .addStringOption(opt =>
        opt
            .setName('lang')
            .setDescription('What language do you want to be quizzed in?')
            .addChoices({ name: 'JavaScript', value: 'js' }, { name: 'Python', value: 'py' })
            .setRequired(true)
    );

module.exports = {
    data,
    category: 'Games',
    cooldown: '1m',
    async execute(interaction) {
        const lang = interaction.options.getString('lang');

        let puzzle;

        if (lang === 'js') {
            puzzle = javascript[Math.floor(Math.random() * javascript.length)];
        } else {
            puzzle = python[Math.floor(Math.random() * python.length)];
        }

        const row = new ActionRowBuilder();
        const embed = new EmbedBuilder().setTitle(puzzle.title).setColor('#242429');

        let text = '';

        for (const opt of Object.keys(puzzle.options)) {
            text += `${opt}) \`${puzzle.options[opt].text}\`\n`;
            row.addComponents(new ButtonBuilder().setCustomId(opt).setLabel(opt).setStyle(ButtonStyle.Primary));
        }

        text += `\`\`\`${lang}\n${puzzle.code}\`\`\``;

        embed.setDescription(text);

        const message = await interaction.reply({ embeds: [embed], components: [row], fetchReply: true });

        const filter = async i => {
            if (i.user.id === interaction.user.id) {
                await i.deferUpdate();
                return true;
            } else {
                await i.reply({ content: `${failed} You cannot use this button`, flags: MessageFlags.Ephemeral });
                return false;
            }
        };

        const collector = message.createMessageComponentCollector({ filter, time: 60000 });

        collector.on('collect', async i => {
            const id = i.customId;

            if (puzzle.options[id].correct) {
                embed.setFooter({ text: 'You were correct!' });
                embed.setColor('#00E09D');
            } else {
                embed.setFooter({ text: 'You were incorrect' });
                embed.setColor('#FF434F');
            }

            for (const c of row.components) {
                c.setStyle(ButtonStyle.Secondary);
                c.setDisabled(true);
            }

            row.components[Object.keys(puzzle.options).indexOf(id)].setStyle(ButtonStyle.Primary);

            await interaction.editReply({ embeds: [embed], components: [row] });
        });

        collector.on('end', async collected => {
            if (collected.size === 0) {
                await interaction.editReply({ content: `${failed} You were too slow!`, embeds: [], components: [] });
            }
        });
    }
};
