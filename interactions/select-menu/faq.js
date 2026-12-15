const { EmbedBuilder, channelMention, roleMention, chatInputApplicationCommandMention, MessageFlags } = require('discord.js');

const modChannelId = '792094383973072926';
const botChatId = '792103029494775838';
const modsCommandId = '1092490094256066585';
const supportId = '898553229724504106';

const failed = '<:failed:1109558702740078654>';

const questions = [
    `You can find all mods in the ${channelMention(
        modChannelId
    )} channel, or take use of the command ${chatInputApplicationCommandMention(
        'mods',
        modsCommandId
    )} in ${channelMention(botChatId)} and you'll be prompted with a easy to use menu to select mods from.`,
    `Make sure that either script (null or normal) is being stored in your \`autoexec.cfg\`\nIf you store it in any other file, make sure it's being executed.\n\nIf it still doesn't work, paste these commands in console one by one:\n\`bind w +fw\`\n\`bind s +bw\`\n\`bind a +ml\`\n\`bind d +mr\`\n\n__Note__: If you use mastercomfig, your \`autoexec.cfg\` is likely stored in \`tf\\cfg\\overrides\` (if you don't have the \`overrides\` folder, you can download the template [here](https://github.com/mastercomfig/mastercomfig/releases/latest/download/template.zip))`,
    `Make sure that your crosshair is enabled, you can do this with the console command \`crosshair 1\`.\n\nYou also need to have your crosshair file set to none. This is done through the command \`cl_crosshair_file ""\` (It is recommended to copy the command directly to not mistake the quote signs with similar looking ones!)\n\nMake sure that the \`crosshairs.zip\` was extracted and the folder was put in \`tf\\custom\`. This folder should should contain 2 folders: One called \`materials\` and one called \`scripts\`. If any of them is missing, redownload the package until you get them both.\n\nIf it's still not working for whatever reason, I recommend you try [Venom's Crosshairs](https://youtu.be/jMYlCj7QxJo?si=06G0Yvzm7hlN1Rio) or contact ${roleMention(
        supportId
    )} for further assistance.`,
    `First of all, you wanna make sure you're running the newest .NET framework version. You can find it ([here](https://dotnet.microsoft.com/en-us/download))\n\nIf you get an \`"Unexpected error has occurred... smthin smthin"\` with Radeon Mod, it could be that your GPU/APU is not compatible with the program.\nHere is a list of Supported Hardware (GPUs and APUs):\n\nRadeon R9 Fury, R9 300, and R7 300 Series, Radeon R9 200, R7 200, HD 7000, HD 6000, and HD 5000 Series, AMD Mobility Radeon Notebooks, Radeon HD 4000, HD 3000, and HD 2000 Series, AMD Radeon Dual Graphics\n\n__Note__: Make sure mipmaptextures and filtertextures is on. You can copy paste this command into the console to do that: \n\`mat_filtertextures 1;mat_mipmaptextures 1\``,
    `If you're using Mastercomfig, fallow the instructions found [here](https://github.com/WhyiMicro/TF2-Mods/tree/main/15.2%20lerp#installation-mastercomfig)!\n\nIf you have a \`autoexec.cfg\` from before, you can simply copy paste the content of [this](https://raw.githubusercontent.com/tf2iMicro/TF2-Mods/main/15.2%20lerp/autoexec.cfg) into a empty line.\n\nIf you don't have a \`autoexec.cfg\` from before, make sure the one you downloaded is placed in \`tf\\custom\`\n\n__Note__: While 15.2 lerp seems like the best option for all classes on paper, that's not really the case. When using 15.2 lerp, you're likely to experience packet loss in some situations. Thus, I recommend you use 30.3 lerp for hitscan classes and 15.2 lerp for projectile classes.`,
    `Depending on your computer, TF2 may run poorly. Here are some tips to improve performance and boost your fps:\nGet a fps config. The best one available right now is [mastercomfig](https://comfig.app/app/) by far. (I suggest using the low preset)\n\nDisable your discord overlay. While it's nice being able to see who's in call and who's talking, the in-game overlay is costing you frames! You can disable it by going to \`Settings > Game Overlay\` and ticking off the setting called \`Enable in-game overlay.\`\n\nTry using some fps boosting mods such as the [flat textures mod](https://youtu.be/klIRfVyvvi4?si=irZd1xxQRCTp6m4A) or [no hats mod](https://youtu.be/7ekEWsdj1A8?si=uyOmdcT6LK3Sw-ga). (Tends to work best on low-end PCs)\n\nTweak your Level Of Detail settings (aka LOD tweaks), this can be done through NVIDIA inspector for people with NVIDIA GPUs/APUs or Radeonmod for AMD users. (Only some AMD GPUs/APUs are supported) If you have a Intel GPU/APU, you can use a program called HiAlgo BOOST. For instructions on how, please ping ${roleMention(
        supportId
    )}.\n\nIn some cases, changing your DirectX level to an older version with launch options can positivity impact performance:\nPut \`-dxlevel [level]\` in launch options, launch the game, close it and remove the setting. I recommend using \`-dxlevel 81\`, but level 80, 81, 90, and 95 are all supported.\n\nYou could also try mastercomfig's [OS optimizations](https://docs.mastercomfig.com/latest/os/)\n\nThere's also a bunch of different launch optiosn, but the most optimized are: \`-novid -nojoy -nosteamcontroller -nohltv -particles 1 -precachefontchars -noquicktime\`\n\nLower your resolution: I know a lot of people really don't wanna resort to lowering their resolution, but in many cases it doesn't need to be lowered by much to make a big difference. I suggest you try it at different resolutions until you find something that's balanced`
];

module.exports = {
    id: 'faq',
    async execute(interaction) {
        const userId = interaction.user.id;

        const message = interaction.message;
        const authorId = message.interaction.user.id;

        if (authorId !== userId) {
            return await interaction.reply({ content: `${failed} You cannot use this menu`, flags: MessageFlags.Ephemeral });
        }

        const value = interaction.values[0];
        const arr = message.components[0].components[0].options;
        const title = arr.find(c => c.value === value).label;

        const embed = new EmbedBuilder()
            .setTitle(`Q: ${title}`)
            .setDescription(questions[parseInt(value)])
            .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() })
            .setColor('#242429');

        await interaction.deferUpdate();
        await interaction.editReply({ embeds: [embed], components: [message.components[0]] });
    }
};
