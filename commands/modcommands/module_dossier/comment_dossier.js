const { SlashCommandBuilder, MessageFlags } = require('discord.js');

const { embedCall } = require('../../../utils/embed.js');
const { modrole } = require('../../../config.json'); // Импорт ID важных ролей из config
const { updatedoss } = require('./processing.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('comment_dossier')
        .setDescription("Put a note in someone's dossier.")
        .addUserOption((option) => option.setName('member').setDescription('Selected member to be noted.').setRequired(true))
        .addStringOption((option) => option.setName('note').setDescription('Notes on the member.').setRequired(true)),

    async execute(interaction) {
        const start = performance.now();
        if (!interaction.member.roles.cache.has(modrole)) { // Нет роли комиссара?
            return interaction.reply({ embeds: [embedCall(3, true, performance.now() - start)], flags: MessageFlags.Ephemeral });
        }

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });

        const user = interaction.options.getUser('member') ?? interaction.user;
        const note = interaction.options.getString('note');

        updatedoss.run(note, user.id);

        return interaction.editReply({ embeds: [embedCall(4, false, performance.now() - start)] });
    },
};
