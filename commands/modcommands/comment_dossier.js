const {SlashCommandBuilder, InteractionContextType, MessageFlags } = require("discord.js");
const {embed_template} = require("../../embed_template");

module.exports = {

    data: new SlashCommandBuilder()
        .setName('досье')
        .setDescription('Просмотр досье участника.')
        .addUserOption((option) => option.setName('участник').setDescription('досье указанного участника').setRequired(false)),

    async execute(interaction) {
        const start = performance.now();

        const user = interaction.options.getUser('участник') ?? interaction.user;
        const member = interaction.options.getMember('участник') ?? interaction.member;

        const roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .map(role => role.toString())
            .join(', ') || 'Нет ролей';

        const elapsed = performance.now() - start;

        const embed = new embed_template(
            "Досье | " + user.displayName + ' (@' + user.username + ')',
            ("Роли: " + roles),
            user.avatarURL({ size: 2048 }),
            [
                { name: 'История наказаний', value: '1.1 (2 раза), бан' },
                { name: 'Комментарии от чекистов:', value: '@ANARCHIST - Уёбище' },
                { name: '\u200B', value: '\u200B' },
                { name: 'Время на сервере:', value: '1488 ч', inline: true },
                { name: 'Наказаний', value: '3', inline: true },
                { name: 'Амнистий', value: '1', inline: true },
            ],
            null,
            {
                text: 'Kaia | Досье',
                iconURL: interaction.client.user.displayAvatarURL()
            }
        )
        await interaction.reply( { embeds: [embed.get()], flags: MessageFlags.Ephemeral } );
    },
}