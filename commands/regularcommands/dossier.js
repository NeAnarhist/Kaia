const {SlashCommandBuilder, MessageFlags } = require("discord.js");
const {embed_template} = require("../../embed_template"); // Шаблон Embed
const config = require("../../config.json"); // Импорт ID важных ролей из config

module.exports = {
    data: new SlashCommandBuilder()
        .setName('досье')
        .setDescription('Просмотр досье участника.')
        .addUserOption((option) => option.setName('участник').setDescription('досье указанного участника').setRequired(false)),

    async execute(interaction) {
        const start = performance.now(); // Измеряем старт

        const formatTime = ms => {
            const days = Math.floor(ms / 86_400_000);
            const hours = Math.floor(ms / 3_600_000) % 24;
            const minutes = Math.floor(ms / 60_000) % 60;

            return `${days} дн. ${hours} ч. ${minutes} мин.`;
        }; // Функция для форматирования времени. Используется в измерении времени нахождения на сервере.

        const user = interaction.options.getUser('участник') ?? interaction.user; // Получаем пользователя по Discord (При пустом пользователе указывается автор вызова)
        const member = interaction.options.getMember('участник') ?? interaction.member; // Получаем пользователя по Серверу (При пустом пользователе указывается автор вызова)

        const joinedAt = member.joinedAt; // Получаем дата входа на сервер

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

        const embed = new embed_template(
            "Досье | " + member.displayName + ' (@' + user.username + ')',
            ("**Основные Роли:**  " + important_roles + '\n\n**Второстепенные Роли:**  ' + secondary_roles),
            { name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() },
            user.avatarURL({ size: 2048 }),
            { name: 'Время на сервере: ', value: formatTime(Date.now() - joinedAt.getTime()) },
            null,
            {
                text: 'Kaia | Досье',
                iconURL: interaction.client.user.displayAvatarURL()
            }
        ) // Инициализация Embed по шаблону

        await interaction.reply( { embeds: [embed.get()], flags: MessageFlags.Ephemeral } );
    },
}