const {SlashCommandBuilder, InteractionContextType} = require("discord.js");
const {embed_template} = require("../../embed_template");

module.exports = {
    mute: new SlashCommandBuilder()
        .setName('мут')
        .setDescription('Замутить участника')
        .addUserOption((option) => option.setName('участник').setDescription('замутить указанного участника').setRequired(true))
        .addStringOption((option) =>
            option
                .setName('причина')
                .setDescription('причина для мута.')
                .setRequired(true)
                .addChoices(
                    {name: '1.1 - Запрещено отправлять в чаты NSFW контент', value: '1.1'},
                ), // сделать отдельный .json с правилами и values подключить к наказаниям.
        ),
    async execute(interaction) {


    }
}
