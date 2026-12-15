const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const data = new SlashCommandBuilder()
    .setName('roulette')
    .setDescription('Try your luck with your life!')
    .addIntegerOption(opt =>
        opt
            .setName('bullets')
            .setDescription('The amount of bullets in the gun. It can be from 1 to 6.')
            .setMinValue(1)
            .setMaxValue(6)
            .setRequired(true)
    )

module.exports = {
    data,
    category: 'Games',
    cooldown: '1m',
    async execute(interaction) {

        // Meldinger som blir sent dersom man overlever. Kan legges til flere meldinger.
        const surviveMsg = [
            "Yey you survived, but don't do it again!!",
            "If you pulled the trigger one more time you would have died",
            "Wow that was close",
            "It's your lucky day!!",
            "You survived fortunately or maybe unfortunately"
        ];

        // Meldinger som blir sent dersom man dør. Kan legges til flere meldinger.
        const deathMsg = [
            "Oh no, you died, but what did you expect to happen? :skull: ",
            "There you go, dying again :skull_crossbones: ",
            "Whelp, I'm not cleaning that up (づò෴ó)づ",
            "Now you have two more holes in your head!"
        ];

        const bullet = interaction.options.getInteger('bullets');

        let number = parseInt(Math.random() * 6, 10)

        //Tilfellet når spilleren velger å ta sjansen med 6 kuler
        if (bullet == 6) {
            const embed = new EmbedBuilder()
                .setColor(0xff0000)
                .setTitle('Are you sure?')
                .setDescription('The gun is fully loaded. Do you really want to proceed?');

            // Legger til knapper for å svare ja eller nei
            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('yes')
                        .setLabel('Yes')
                        .setStyle(ButtonStyle.Success),
                    new ButtonBuilder()
                        .setCustomId('no')
                        .setLabel('No')
                        .setStyle(ButtonStyle.Danger)
                );

            const response = await interaction.reply({ embeds: [embed], components: [row] });

            const filter = i => i.user.id === interaction.user.id && (i.customId === 'yes' || i.customId === 'no');

            try {
                const confirmation = await response.awaitMessageComponent({ filter, time: 60000 });
                await confirmation.deferUpdate();

                // Tilfellet når brukeren velger ja
                if (confirmation.customId === 'yes') {
                    const updatedEmbed = new EmbedBuilder()
                        .setColor(0xff0000)
                        .setTitle('You died')
                        .setDescription("You went and killed yourself! :sunglasses:");
                    
                    await interaction.editReply({ embeds: [updatedEmbed], components: [] });
                } 
                // Tilfellet når brukeren velger nei
                else if (confirmation.customId === 'no') {
                    const updatedEmbed = new EmbedBuilder()
                        .setColor(0x00ff00)
                        .setTitle('You survived')
                        .setDescription("You put down the revolver and started crying :cry:");
                    
                    await interaction.editReply({ embeds: [updatedEmbed], components: [] });
                }
            } catch (e) {
                console.error('Error:', e);
                const errorEmbed = new EmbedBuilder()
                    .setColor(0xff0000)
                    .setDescription('An error occurred while processing your request.');
                
                await interaction.editReply({ embeds: [errorEmbed], components: [] });
            }
        } 
        // Tilfellet når man overlever
        else if (bullet < number) {
            const embed = new EmbedBuilder()
                .setColor(0x00ff00)
                .setTitle('You survived')
                .setDescription(surviveMsg[Math.floor(Math.random() * surviveMsg.length)]);

            await interaction.reply({ embeds: [embed] });
        } else {
            // 1:10000 sjanse for at revolveren jammer når man egentlig skal dø
            let jam = parseInt(Math.random() * 6, 10000);
            if(jam == 1) {
                const embed = new EmbedBuilder()
                    .setColor(0xff0000)
                    .setTitle('Wow')
                    .setDescription('Wait what? The gun jammed, you were lucky and survived!');

                await interaction.reply({ embeds: [embed] });
            }
            // Tilfellet når man dør
            else {
                const embed = new EmbedBuilder()
                    .setColor(0xff0000)
                    .setTitle('You died')
                    .setDescription(deathMsg[Math.floor(Math.random() * deathMsg.length)]);
    
                await interaction.reply({ embeds: [embed] });
            }
        } 
    }
};
