const SteamID = require('steamid');
const Long = require('long');
const axios = require('axios').default;
const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const profileSchema = require('../../models/profile');
const { apiKey } = require('../../config');

const link = `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/?key=${apiKey}&steamids=`;

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';

const data = new SlashCommandBuilder()
    .setName('steam')
    .setDescription('Syncs your Steam account with Discord')
    .addSubcommand(cmd =>
        cmd
            .setName('tradeurl')
            .setDescription('Uses your trade offer URL to link your Steam account')
            .addStringOption(opt => opt.setName('url').setDescription('Your Steam trade offer URL').setRequired(true))
    )
    .addSubcommand(cmd =>
        cmd
            .setName('account')
            .setDescription('Uses your SteamID64 to link your Steam account')
            .addStringOption(opt => opt.setName('steamid64').setDescription('Your SteamID64').setRequired(true))
    );

module.exports = {
    data,
    category: 'General',
    async execute(interaction) {
        const command = interaction.options.getSubcommand();

        switch (command) {
            case 'tradeurl':
                const tradeurl = interaction.options.getString('url');
                const check = ['https://steamcommunity.com/tradeoffer/new/?', 'partner=', 'token='];

                if (!tradeurl.includes(check[0]) || !tradeurl.includes(check[1]) || !tradeurl.includes(check[2])) {
                    return await interaction.reply({
                        content: `${failed} Please input a valid Steam trade offer URL`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const partner = tradeurl.split('partner=')[1].split('&')[0];
                const account = new Long(partner, 0x1100001).toString();
                const steamID64 = new SteamID(account).getSteamID64();

                if (!steamID64) {
                    return await interaction.reply({
                        content: `${failed} Please input a valid Steam trade offer URL`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const { data } = await axios.get(link + steamID64);
                const name = data.response.players[0]?.personaname;

                if (!name) {
                    return await interaction.reply({
                        content: `${failed} Could not find that Steam account`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                await profileSchema.updateOne(
                    { guildId: interaction.guildId, userId: interaction.user.id },
                    { steamID64, tradeurl }
                );

                await interaction.reply(`${success} Synced your account to the Steam user \`${name}\``);

                break;
            case 'account':
                let steamAccount;

                try {
                    steamAccount = new SteamID(interaction.options.getString('steamid64').trim());
                } catch {}

                if (!steamAccount?.isValidIndividual()) {
                    return await interaction.reply({
                        content: `${failed} Please input a valid SteamID64`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                const accountId = steamAccount.getSteamID64();
                const { data: data2 } = await axios.get(link + accountId);
                const name2 = data2.response.players[0]?.personaname;

                if (!name2) {
                    return await interaction.reply({
                        content: `${failed} Could not find that Steam account`,
                        flags: MessageFlags.Ephemeral
                    });
                }

                await profileSchema.updateOne(
                    { guildId: interaction.guildId, userId: interaction.user.id },
                    { steamID64: accountId }
                );

                await interaction.reply(`${success} Synced your account to the Steam user \`${name2}\``);
        }
    }
};
