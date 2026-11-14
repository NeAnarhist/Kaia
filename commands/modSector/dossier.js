const {SlashCommandBuilder, InteractionContextType, MessageFlags } = require("discord.js");
const {embed_template} = require("../../embed_template");
const config = require("../../config.json");

module.exports = {

    data: new SlashCommandBuilder()
        .setName('досье')
        .setDescription('Просмотр досье участника.')
        .addUserOption((option) => option.setName('участник').setDescription('досье указанного участника').setRequired(false)),

    async execute(interaction) {
        const start = performance.now();

        const user = interaction.options.getUser('участник') ?? interaction.user;
        const member = interaction.options.getMember('участник') ?? interaction.member;

        const joinedAt = member.joinedAt;

        const formatTime = ms => {
            const days = Math.floor(ms / 86_400_000);
            const hours = Math.floor(ms / 3_600_000) % 24;
            const minutes = Math.floor(ms / 60_000) % 60;

            return `${days} дн. ${hours} ч. ${minutes} мин.`;
        };

        const importantRoleIds = [
            config.modrole,
            config.intelligencerole,
            config.memberrole,
            config.banditrole,
            config.mod_pension_role,
            config.owner_pension_role
        ];

        const important_roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .filter(role => importantRoleIds.includes(role.id))
            .map(role => role.toString())
            .join(', ') || 'Нет ролей';

        const secondary_roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .filter(role => !importantRoleIds.includes(role.id))
            .map(role => role.toString())
            .join(', ') || 'Нет ролей';

        const elapsed = performance.now() - start;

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
        )

        await interaction.reply( { embeds: [embed.get()], flags: MessageFlags.Ephemeral } );
    },
}