const {SlashCommandBuilder, MessageFlags } = require("discord.js");

const { formatTime } = require('../../utils/formatTime.js');
const { embedCall } = require('../../embed.js')
const discord = require("discord.js");
const { modrole } = require("../../config.json"); // Импорт ID важных ролей из config
const { db } = require("../../database/dbinit.js");

const updatedoss = db.prepare(`UPDATE user_general SET general_dossier = ? WHERE id = ?`);

module.exports = {
    data: new SlashCommandBuilder()
        .setName('comment_dossier')
        .setDescription("Put a note in someone's dossier.")
        .addUserOption((option) => option.setName('member').setDescription('Selected member to be noted.').setRequired(true))
        .addStringOption((option) => option.setName('note').setDescription('Notes on the member.').setRequired(true)),

    async execute(interaction) {
        const start = performance.now();
        if (!interaction.member.roles.cache.has(modrole)) { // Нет роли комиссара?
            interaction.reply({ embeds: [embedCall(3, true, performance.now() - start)], flags: MessageFlags.Ephemeral });
        } else {
            const user = interaction.options.getUser('member') ?? interaction.user;
            const member = interaction.options.getMember('member') ?? interaction.member;

            const note = interaction.options.getString('note');

            // Действие с Database (Родион тут сам сделай, а я потом импортирую значение в dossier.js или ты сам?)
            updatedoss.run(note, user.id);

            interaction.reply({ embeds: [embedCall(4, false, performance.now() - start)], flags: MessageFlags.Ephemeral });
        }
    },
}