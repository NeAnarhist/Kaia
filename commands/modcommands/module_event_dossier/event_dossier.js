const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const logger = require('../../../utils/logstandart.js');
const { addEventDossier } = require('./processing.js');

module.exports = {
    data: new discord.SlashCommandBuilder()
        .setName('event_dossier')
        .setDescription('Adds an event entry to a member\'s dossier')
        .addUserOption((option) => option
            .setName('member')
            .setDescription('Member the event relates to')
            .setRequired(true))
        .addStringOption((option) => option
            .setName('dossier')
            .setDescription('Dossier text')
            .setRequired(true)),

    async execute(interaction) {
        if (!interaction.member?.roles?.cache.has(modrole)) {
            return interaction.reply({
                content: 'Недостаточно прав.',
                flags: discord.MessageFlags.Ephemeral,
            });
        }

        const targetUser = interaction.options.getUser('member', true);
        const dossierText = interaction.options.getString('dossier', true);

        await interaction.deferReply({ flags: discord.MessageFlags.Ephemeral });

        // Проверка существования пользователя на сервере через fetch
        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!member) {
            return interaction.editReply({
                content: 'Этот пользователь не находится на сервере.',
            });
        }

        try {
            addEventDossier(
                targetUser.id,
                member.joinedTimestamp ?? Date.now(),
                interaction.user.id,
                Date.now(),
                dossierText,
            );

            logger.info(
                'module_event_dossier/event_dossier.js',
                `Added event dossier entry for ${targetUser.username} (${targetUser.id}) by ${interaction.user.username} (${interaction.user.id})`,
            );

            return interaction.editReply({
                content: `Запись добавлена в событийное досье участника ${member}.`,
            });
        } catch (error) {
            logger.error(
                'module_event_dossier/event_dossier.js',
                `Failed to add event dossier entry for ${targetUser.username} (${targetUser.id}): ${error?.stack ?? error}`,
            );

            return interaction.editReply({
                content: 'Не удалось добавить запись в досье.',
            });
        }
    },
};
