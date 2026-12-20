const ms = require('ms');
const { SlashCommandBuilder,
	ActionRowBuilder,
	ButtonBuilder,
	ButtonStyle,
	EmbedBuilder,
	PermissionFlagsBits,
	roleMention,
	messageLink, MessageFlags } = require('discord.js');
const giveawaySchema = require('../../models/giveaways');
const { guildId } = require('../../config');

const roleId = '1020774978230165624'; // @giveaway role
const channelId = '869539626367459339'; // #giveaways channel

const failed = '<:failed:1109558702740078654>';
const success = '<:success:1109558666295771228>';
const serverLogo = '<:logo:1291485965319274516>';
const giveawayEmoji = '<a:giveaway:1291486660563042426>';

const data = new SlashCommandBuilder()
	.setName('giveaway')
	.setDescription('Manages the giveaways of the server')
	.addSubcommand((cmd) =>
		cmd
			.setName('start')
			.setDescription('Starts a giveaway')
			.addStringOption((opt) =>
				opt.setName('time').setDescription('The time until the giveaway ends (s/m/d)').setRequired(true)
			)
			.addIntegerOption((opt) =>
				opt.setName('winners').setDescription('The amount of winners').setMinValue(1).setRequired(true)
			)
			.addStringOption((opt) =>
				opt.setName('prize').setDescription('The prize each winner will be awarded').setMaxLength(256).setRequired(true)
			)
			.addBooleanOption((opt) =>
				opt.setName('steamtrade').setDescription('Will the prize be claimed via Steam trade?').setRequired(true)
			)
			.addStringOption((opt) => opt.setName('thumbnail').setDescription('An image-URL for the prize').setRequired(false))
			.addIntegerOption((opt) =>
				opt
					.setName('minlevel')
					.setDescription('The minimum level that is required to join the giveaway')
					.setMinValue(1)
					.setRequired(false)
			)
	)
	.addSubcommand((cmd) =>
		cmd
			.setName('end')
			.setDescription('Ends a giveaway and selects the winners')
			.addStringOption((opt) =>
				opt.setName('message_id').setDescription('The ID of the message with the giveaway-embed').setRequired(true)
			)
	)
	.addSubcommand((cmd) =>
		cmd
			.setName('delete')
			.setDescription('Deletes a giveaway')
			.addStringOption((opt) =>
				opt.setName('message_id').setDescription('The ID of the message with the giveaway-embed').setRequired(true)
			)
	)
	.setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers);

module.exports = {
	data,
	category: 'General',
	async execute(interaction) {
		const command = interaction.options.getSubcommand();

		if (command === 'start') {
			const duration = ms(interaction.options.getString('time'));

			if (!duration || duration < 1800000) {
				return await interaction.reply({
					content: `${failed} Please input a valid time (>30m)`,
					flags: MessageFlags.Ephemeral,
				});
			}

			const winnerCount = interaction.options.getInteger('winners');
			const prize = interaction.options.getString('prize');
			const steamTrade = interaction.options.getBoolean('steamtrade');
			const thumbnail = interaction.options.getString('thumbnail');
			const level = interaction.options.getInteger('minlevel');

			const historySize = await giveawaySchema.countDocuments();

			const authorId = interaction.user.id;
			const number = historySize + 1;
			const startAt = Date.now();
			const endAt = startAt + duration;
			const prizeMessage = `#${number} - ${prize}`;
			const embedColor = '#5865f2';
			const embedColorEnd = '#242429';
			const minLevel = level || 1;

			const giveaway = {
				messageId: undefined,
				channelId,
				guildId,
				authorId,
				number,
				minLevel,
				startAt,
				endAt,
				winnerCount,
				prize,
				steamTrade,
				embedColor,
				embedColorEnd,
			};

			const header = `# ${serverLogo} A new giveaway is being hosted! ${roleMention(roleId)}`;
			const embed = new EmbedBuilder()
				.setTitle(`${prizeMessage} ${giveawayEmoji}`)
				.setDescription(`Press the button to participate!\n\nDrawing: <t:${Math.ceil(endAt / 1000)}:R>\nTotal entries: 0`)
				.setFooter({ text: `${winnerCount} ${winnerCount > 1 ? 'winners' : 'winner'}` })
				.setTimestamp(startAt)
				.setColor(embedColor);

			if (thumbnail) {
				if (!/\.(gif|jpe?g|png|webp|bmp)$/i.test(thumbnail)) {
					return await interaction.reply({
						content: `${failed} Please input a valid image-URL`,
						flags: MessageFlags.Ephemeral,
					});
				}

				embed.setThumbnail(thumbnail);
				giveaway.thumbnail = thumbnail;
			}

			const row = new ActionRowBuilder().addComponents(
				new ButtonBuilder().setCustomId('enter').setLabel('Enter').setStyle(ButtonStyle.Primary)
			);

			const channel = await interaction.client.channels.fetch(channelId);

			try {
				const message = await channel.send({ content: header, embeds: [embed], components: [row] });
				giveaway.messageId = message.id;

				await new giveawaySchema(giveaway).save();

				await interaction.reply(`${success} Started the giveaway in ${messageLink(channelId, message.id)}`);
			} catch (error) {
				await interaction.reply({
					content: `${failed} There was an error while trying to start the giveaway`,
					flags: MessageFlags.Ephemeral,
				});
			}
		} else if (command === 'end') {
			const messageId = interaction.options.getString('message_id');
			const giveaway = await giveawaySchema.findOne({ messageId, guildId });

			if (!giveaway) {
				return await interaction.reply(`${failed} There is no giveaway associated with that message ID`);
			}

			if (giveaway.ended) {
				return await interaction.reply(`${failed} This giveaway has already ended`);
			}

			try {
				giveaway.endAt = Date.now();
				await giveaway.save();

				await interaction.reply(`${success} Giveaway has been ended`);
			} catch (error) {
				await interaction.reply({
					content: `${failed} There was an error while trying to end the giveaway`,
					flags: MessageFlags.Ephemeral,
				});
			}
		} else if (command === 'delete') {
			const messageId = interaction.options.getString('message_id');
			const giveaway = await giveawaySchema.findOne({ messageId, guildId });

			if (!giveaway) {
				return await interaction.reply(`${failed} There is no giveaway associated with that message ID`);
			}

			const channel = await interaction.client.channels.fetch(channelId);
			const message = await channel.messages.fetch(messageId).catch(() => null); // Already deleted

			try {
				await message?.delete();
				await giveawaySchema.findOneAndDelete({ messageId, guildId });

				await interaction.reply(`${success} Giveaway has been deleted`);
			} catch (error) {
				await interaction.reply({
					content: `${failed} There was an error while trying to delete the giveaway`,
					flags: MessageFlags.Ephemeral,
				});
			}
		}
	},
};
