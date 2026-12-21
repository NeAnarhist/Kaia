const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const logger = require('../../../utils/logstandart.js');
const { deleteEventDossier } = require('./processing.js');

module.exports = {
    data: new discord.SlashCommandBuilder()
        .setName('delete_event_dossier')
        .setDescription('Deletes an event dossier entry by its ID')
        .addIntegerOption((option) => option
            .setName('id')
            .setDescription('ID of the event dossier entry')
            .setRequired(true)
            .setMinValue(1)),

    async execute(interaction) {
        if (!interaction.member?.roles?.cache.has(modrole)) {
            return interaction.reply({
                content: 'Недостаточно прав.',
                flags: discord.MessageFlags.Ephemeral,
            });
        }

        const entryId = interaction.options.getInteger('id', true);

        await interaction.deferReply({ flags: discord.MessageFlags.Ephemeral });

        try {
            const result = deleteEventDossier.run(entryId, interaction.user.id);

            if (result.changes === 0) {
                return interaction.editReply({
                    content: 'Запись не найдена или вы не являетесь её автором.',
                });
            }

            logger.info(
                'module_event_dossier/delete_event_dossier.js',
                `Deleted event dossier entry #${entryId} by ${interaction.user.username} (${interaction.user.id})`,
            );

            return interaction.editReply({
                content: `Запись #${entryId} удалена из событийного досье.`,
            });
        } catch (error) {
            logger.error(
                'module_event_dossier/delete_event_dossier.js',
                `Failed to delete event dossier entry #${entryId}: ${error?.stack ?? error}`,
            );

            return interaction.editReply({
                content: 'Не удалось удалить запись из досье.',
            });
        }
    },
};
