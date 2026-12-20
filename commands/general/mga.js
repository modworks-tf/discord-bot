const path = require('node:path');
const dgram = require('node:dgram');
const axios = require('axios').default;
const cheerio = require('cheerio');
const SteamID = require('steamid');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { SlashCommandBuilder, AttachmentBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const { apiKey } = require('../../config');

const profileSchema = require('../../models/profile');
const mgaLink = 'https://mga.jumpacademy.tf/profile/?id=';
const serversLink = 'https://mga.jumpacademy.tf/servers/';
const steamLink = 'https://jumpacademy.tf/connect/';
const leaderboardLink = 'https://mga.jumpacademy.tf/leaderboard/';
const steamProfileLink = 'https://steamcommunity.com/profiles/';
const profileRegex = /^https:\/\/steamcommunity\.com\/profiles\/\d+\/?$/;
const vanityRegex = /^https:\/\/steamcommunity\.com\/id\/[A-Za-z0-9_-]+\/?$/;
const vanityLink = `http://api.steampowered.com/ISteamUser/ResolveVanityURL/v0001/?key=${apiKey}&vanityurl=`;

const failed = '<:failed:1109558702740078654>';

const data = new SlashCommandBuilder()
	.setName('mga')
	.setDescription("Gets information related to Jump Academy's MGA")
	.addSubcommand((cmd) =>
		cmd
			.setName('profile')
			.setDescription('Gets information about a MGA profile')
			.addUserOption((opt) =>
				opt.setName('member').setDescription('A server member that has their Steam account linked').setRequired(false)
			)
			.addStringOption((opt) =>
				opt
					.setName('steamid')
					.setDescription("A player's steamID (e.g. steamID, steamID3 or steamID64) or profile/vanity URL")
					.setRequired(false)
			)
	)
	.addSubcommand((cmd) =>
		cmd
			.setName('server')
			.setDescription('Gets information about a MGA server')
			.addStringOption((opt) =>
				opt
					.setName('location')
					.setDescription('The server of choice')
					.addChoices(
						{ name: 'EU', value: 'EU' },
						{ name: 'Asia', value: 'Asia' },
						{ name: 'US West', value: 'US West' },
						{ name: 'US Central', value: 'US Central' },
						{ name: 'US East', value: 'US East' }
					)
					.setRequired(true)
			)
	)
	.addSubcommand((cmd) => cmd.setName('leaderboard').setDescription('Displays the top 10 players on MGA'));

module.exports = {
	data,
	category: 'General',
	cooldown: '15s',
	async execute(interaction) {
		const command = interaction.options.getSubcommand();

		if (command === 'profile') {
			const target = interaction.options.getUser('member') || interaction.user;
			const steamId = interaction.options.getString('steamid');

			if (interaction.options.getUser('member') && steamId) {
				return await interaction.reply({
					content: `${failed} Please select only one of the options`,
					flags: MessageFlags.Ephemeral
				});
			}

			if (target.bot) {
				return await interaction.reply({ content: `${failed} Please mention a valid user`, flags: MessageFlags.Ephemeral });
			}

			let profile;

			if (!steamId) {
				profile = await profileSchema.findOne({ guildId: interaction.guildId, userId: target.id });

				if (!profile?.steamID64) {
					return await interaction.reply(
						target === interaction.user
							? `${failed} Link your Steam account with the command \`/steam account\``
							: `${failed} ${target.displayName}'s Steam account is not linked`
					);
				}
			}

			let sid;
			await interaction.deferReply();

			if (profileRegex.test(steamId)) {
				sid = new SteamID(steamId.split('/')[4]);
			} else if (vanityRegex.test(steamId)) {
				try {
					const { data } = await axios.get(vanityLink + steamId.split('/')[4]);
					sid = new SteamID(data.response.steamid);
				} catch (error) {
					return await interaction.editReply(`${failed} There was an error while trying to convert the vanity URL`);
				}
			}

			if (!sid) {
				try {
					sid = new SteamID(steamId ? steamId : profile.steamID64);
				} catch (error) {
					return await interaction.editReply(`${failed} Please provide a valid SteamID`);
				}
			} else if (!sid.isValid()) {
				return await interaction.editReply(`${failed} Please provide a valid SteamID`);
			}

			try {
				const { data } = await axios.get(mgaLink + sid.getSteamID64());
				const $ = cheerio.load(data);

				const rank = $('.prank').text();
				const name = $('.pname').text();

				if (!name) {
					return await interaction.editReply(`${failed} That player does not have a MGA-profile`);
				}

				const avatar = $('.mcontent a img').attr('src');
				const active = $('.pactive').text().trimEnd();
				let inactive = parseInt(active.split(' ')[1]);

				const table = $('.mcontent table tbody');
				const text = $(table).children().text().split(' ').join('').split('\n');

				const points = parseInt(text[5]);

				if (inactive === 'Today') inactive = 0;
				if (inactive === 'Yesterday') inactive = 1;

				const pointLoss = inactive && inactive > 6 ? ((inactive - 6) * 20).toLocaleString() : 0;
				let description = active && active !== 'Active:' ? `${active}\n\n` : '';

				if (points) {
					description += `**Points**: ${points.toLocaleString()} ${pointLoss ? `(- ${pointLoss})` : ''}\n`;
				}

				const kills = parseInt(text[8]);
				const deaths = parseInt(text[11]);
				const kdr = text[26];
				const dominations = parseInt(text[14]);
				const duelWins = parseInt(text[17]);
				const duelLosses = parseInt(text[20]);
				const dWLR = (duelWins / duelLosses).toFixed(2);
				const highestKillstreak = parseInt(text[23]);

				description += `**Kills**: ${kills.toLocaleString()}\n**Deaths**: ${deaths.toLocaleString()}\n**KDR**: ${kdr}\n**Dominations**: ${dominations.toLocaleString()}\n**Duel Wins**: ${duelWins.toLocaleString()}\n**Duel Losses**: ${duelLosses.toLocaleString()}${
					duelLosses ? `\n**Duel WLR**: ${dWLR}` : ''
				}\n**Highest Killstreak**: ${highestKillstreak.toLocaleString()}`;

				const embed = new EmbedBuilder()
					.setTitle(`[${rank}] ${name}`)
					.setThumbnail(avatar)
					.setDescription(
						`${description}\n\n[Steam Profile](${steamProfileLink + sid.getSteamID64()})`
					)
					.setColor('#40505c');

				await interaction.editReply({ embeds: [embed] });
			} catch (error) {
				console.log(error);
				await interaction.editReply(`${failed} There was an error while trying to fetch the MGA-profile`);
			}
		} else if (command === 'server') {
			const server = interaction.options.getString('location');
			await interaction.deferReply();

			try {
				const { data } = await axios.get(serversLink);
				const $ = cheerio.load(data);

				const row = $('.svrow')
					.filter((i, e) => $(e).find('.svname').text().trim().endsWith(`| ${server}`))
					.first();

				const name = row.find('.svname').text().trim();
				const ip = row.find('a').attr('href').replace('steam://connect/', '');
				const count = row.find('.svplayers').text().trim();
				const status = count === 'OFFLINE' || ip.startsWith('0.0.0.0') ? 'offline' : 'online';

				const embed = new EmbedBuilder()
					.setTitle(name)
					.setDescription(`Status: \`${status}\`\nAddress: [${ip}](${steamLink + ip})`)
					.setTimestamp()
					.setColor('#40505c');

				if (status === 'online') {
					const [host, port] = ip.split(':');
					const players = await getPlayers(host, Number(port)).catch(() => []);

					let text = '';

					for (const player of players) {
						if (player.name) text += `${player.name} - ${formatTime(player.duration)}\n`;
					}

					embed.addFields({ name: `Players (${count})`, value: `\`\`\`${text ? text.slice(0, 1000) : 'No players'}\`\`\`` });
				}

				await interaction.editReply({ embeds: [embed] });
			} catch (error) {
				await interaction.editReply(
					`${failed} There was an error while trying to fetch that MGA-server.\nTry checking this instead: ${serversLink}`
				);
			}
		} else if (command === 'leaderboard') {
			await interaction.deferReply();

			const { data } = await axios.get(leaderboardLink);
			let $ = cheerio.load(data);

			const names = $('.lbname').contents().toArray();
			const avatars = [];
			const ids = [];
			const points = [];

			$('.lbavatarimg').each((i, e) => {
				if (i > 9) return;
				avatars.push($(e).attr('src'));
			});

			$('.lbrow a').each((i, e) => {
				if (i > 9) return;
				ids.push($(e).attr('href').split('id=')[1]);
			});

			for (let i = 0; i < 10; i++) {
				const { data: data2 } = await axios.get(mgaLink + ids[i]);
				$ = cheerio.load(data2);

				const table = $('.mcontent table tbody');
				const text = $(table).children().text().split(' ').join('').split('\n');

				points.push(parseInt(text[5]).toLocaleString());
			}

			let width = 800;
			let height = 850;

			const background = '#2A2933';
			const font = 'Ubuntu';

			const fontPath = path.join(__dirname, '..', '..', 'fonts', 'ubuntubold.ttf');
			GlobalFonts.registerFromPath(fontPath, font);

			const canvas = createCanvas(width, height);
			const ctx = canvas.getContext('2d');

			// Background
			let x = 0;
			let y = 0;
			let borderRadius = 20;

			ctx.save();
			border(x, y, width, height, borderRadius);
			ctx.restore();

			ctx.fillStyle = background;
			ctx.fill();

			// Ranks
			ctx.textAlign = 'right';
			ctx.textBaseline = 'top';
			ctx.fillStyle = '#FFFFFF';
			ctx.font = `30px ${font}`;

			x = 92;
			y = 44;

			for (let i = 0; i < 10; i++) {
				ctx.fillText(`${i + 1}.`, x, y);
				y += 81;
			}

			// Names
			ctx.textAlign = 'left';

			x = 189;
			y = 44;

			for (let i = 0; i < 10; i++) {
				ctx.fillText(names[i].data, x, y);
				y += 81;
			}

			// Points
			x = 543;
			y = 44;

			for (let i = 0; i < 10; i++) {
				ctx.fillText(`${points[i]} points`, x, y);
				y += 81;
			}

			// Avatars
			x = 104;
			y = 28;
			width = 64;
			height = 64;
			borderRadius = 10;

			for (const avatar of avatars) {
				const image = await loadImage(avatar);

				ctx.save();
				border(x, y, width, height, borderRadius);
				ctx.clip();
				ctx.drawImage(image, x, y, width, height);
				ctx.restore();

				y += 81;
			}

			const buffer = canvas.toBuffer('image/png');
			const attachment = new AttachmentBuilder(buffer, { name: 'leaderboard.png' });

			await interaction.editReply({ files: [attachment] });

			function border(x, y, w, h, r) {
				if (w < 2 * r) r = w / 2;
				if (h < 2 * r) r = h / 2;
				ctx.beginPath();
				ctx.moveTo(x + r, y);
				ctx.arcTo(x + w, y, x + w, y + h, r);
				ctx.arcTo(x + w, y + h, x, y + h, r);
				ctx.arcTo(x, y + h, x, y, r);
				ctx.arcTo(x, y, x + w, y, r);
				ctx.closePath();
			}
		}
	}
};

// Gets the players on a TF2 server (A2S_PLAYER query)
function getPlayers(host, port) {
	return new Promise((resolve, reject) => {
		const socket = dgram.createSocket('udp4');
		const timeout = setTimeout(() => {
			socket.close();
			reject(new Error('Timed out'));
		}, 4000);

		const send = (challenge) => {
			socket.send(Buffer.concat([Buffer.from([0xff, 0xff, 0xff, 0xff, 0x55]), challenge]), port, host);
		};

		socket.on('error', (error) => {
			clearTimeout(timeout);
			socket.close();
			reject(error);
		});

		socket.on('message', (msg) => {
			// Challenge response, send the request again with the challenge
			if (msg[4] === 0x41) return send(msg.subarray(5, 9));
			if (msg[4] !== 0x44) return;

			clearTimeout(timeout);
			socket.close();

			const players = [];
			let offset = 6;

			for (let i = 0; i < msg[5]; i++) {
				const end = msg.indexOf(0, offset + 1);
				const name = msg.toString('utf8', offset + 1, end);
				const duration = msg.readFloatLE(end + 5);
				offset = end + 9;

				players.push({ name, duration });
			}

			resolve(players);
		});

		send(Buffer.from([0xff, 0xff, 0xff, 0xff]));
	});
}

function formatTime(seconds) {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}
