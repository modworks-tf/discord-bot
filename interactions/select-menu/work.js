const { EmbedBuilder, MessageFlags } = require('discord.js');

const work = require('../../data/work');
const economy = require('../../util/economy');

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const coinsEmoji = '<:coins:1109569162801582080>';

module.exports = {
    id: 'work',
    async execute(interaction) {
        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const authorId = interaction.message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot work for someone else`, flags: MessageFlags.Ephemeral });
        }

        const selection = work.find(job => {
            return job.name === interaction.values[0];
        });

        let embed;

        if (Math.random() < selection.rate) {
            await economy.addCoins(guildId, userId, selection.reward);

            embed = new EmbedBuilder()
                .setTitle(`${success} Success`)
                .setDescription(selection.success)
                .addFields({ name: 'Reward', value: `${selection.reward.toLocaleString()} ${coinsEmoji}` })
                .setColor('#00E09D');
        } else {
            embed = new EmbedBuilder().setTitle(`${failed} Failed`).setDescription(selection.fail).setColor('#FF434F');
        }

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [] });
    }
};
