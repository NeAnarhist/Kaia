const {SlashCommandBuilder, InteractionContextType} = require("discord.js");
const {embed_template} = require("../../embed_template");

module.exports = {

    data: new SlashCommandBuilder()
        .setName('досье')
        .setDescription('Просмотр досье участника.')
        .addUserOption((option) => option.setName('участник').setDescription('досье указанного участника').setRequired(false))
        .addBooleanOption((option) => option.setName('расширенное').setRequired(true)) // булеан
        .setContexts(InteractionContextType.Direct),

    async execute(interaction) {
        const embed = new embed_template("Досье", "Типо йоу вот тебе досье и не выёбывайся")
        await interaction.reply( { embeds: embed.get(), ephemeral: true } );
    },
}