const {SlashCommandBuilder, MessageFlags, EmbedBuilder} = require("discord.js");
const config = require("../../config.json"); // Импорт ID важных ролей из config

const { formatTime } = require('../../utils/formatTime');
const { db } = require("../../database/dbinit");

const selectdoss = db.prepare(`SELECT general_dossier FROM user_general WHERE id = ?`);

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dossier')
        .setDescription('dossier of a member.')
        .addUserOption((option) => option.setName('member').setDescription('dossier of selected member').setRequired(false)),

    async execute(interaction) {
        const start = performance.now(); // Измеряем старт

        const user = interaction.options.getUser('member') ?? interaction.user; // Получаем пользователя по Discord (При пустом пользователе указывается автор вызова)
        const member = interaction.options.getMember('member') ?? interaction.member; // Получаем пользователя по Серверу (При пустом пользователе указывается автор вызова)

        const joinedAt = member.joinedAt; // Получаем дата входа на сервер
        const dossier = selectdoss.get(user.id).general_dossier ?? '';

        const importantRoleIds = [
            config.modrole,
            config.intelligencerole,
            config.memberrole,
            config.banditrole,
            config.mod_pension_role,
            config.owner_pension_role
        ]; // ID важных ролей сгруппированные из config.json

        const important_roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .filter(role => importantRoleIds.includes(role.id))
            .map(role => role.toString())
            .join(', ') || 'Нет ролей'; // Важные Роли

        const secondary_roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .filter(role => !importantRoleIds.includes(role.id))
            .map(role => role.toString())
            .join(', ') || 'Нет ролей'; // Второстепенные Роли

        const elapsed = performance.now() - start; // Получаем конец

        const embed = new EmbedBuilder()
            .setColor(0x2d2f20)
            .setTitle("Досье | " + member.displayName + ' (@' + user.username + ')')
            .setDescription("**Основные Роли:**  " + important_roles + '\n\n**Второстепенные Роли:**  ' + secondary_roles + `\n\nКомментарии: ${null}`)
            .setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })
            .setThumbnail(user.avatarURL({ size: 2048 }))
            .addFields({ name: 'Время на сервере: ', value: formatTime(Date.now() - joinedAt.getTime()) })
            .setImage(null)
            .setTimestamp()
            .setFooter({
                text: 'Kaia | Досье',
                iconURL: interaction.client.user.displayAvatarURL()
        });

        await interaction.reply( { embeds: [embed], flags: MessageFlags.Ephemeral } );
    },
}