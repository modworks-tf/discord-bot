const { EmbedBuilder, MessageFlags } = require('discord.js');
const success = '<:success:1109558666295771228>';

const roles = {
    notifications: '792106246348996628',
    giveaways: '1020774978230165624',
    events: '1020775622718529548'
};

module.exports = {
    id: 'notify',
    async execute(interaction) {
        const customId = interaction.customId.split(`${this.id}_`)[1];

        if (customId === 'info') {
            const embed = new EmbedBuilder()
                .setTitle('Information')
                .addFields(
                    { name: '🔔 Notifications', value: 'Notifies you whenever iMicro streams or uploads a video' },
                    { name: '🎉 Giveaways', value: 'Notifies you whenever there is a new giveaway' },
                    { name: '🎮 Events', value: 'Notifies you whenever there is a new event happening' }
                )
                .setColor('#2E3036');

            return await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        }

        const roleId = roles[customId];
        const member = interaction.guild.members.cache.get(interaction.user.id);

        if (member.roles.cache.has(roleId)) {
            await member.roles.remove(roleId);
            await interaction.reply({ content: `${success} You are not notified of \`${customId}\``, flags: MessageFlags.Ephemeral });
        } else {
            await member.roles.add(roleId);
            await interaction.reply({ content: `${success} You are notfied of \`${customId}\``, flags: MessageFlags.Ephemeral });
        }
    }
};
