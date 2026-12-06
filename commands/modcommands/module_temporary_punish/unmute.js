const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const logger = require('../../../utils/logstandart.js');

const UNMUTE_REASON = 'Временное наказание снято.';

module.exports = {
    data: new discord.SlashCommandBuilder()
        .setName('unmute')
        .setDescription('Removes a timeout from a member')
        .addUserOption((option) => option
            .setName('member')
            .setDescription('Member to unmute')
            .setRequired(true)),

    async execute(interaction) {
        if (!interaction.member?.roles?.cache.has(modrole)) {
            return interaction.reply({
                content: 'Вы не комиссар.',
                flags: discord.MessageFlags.Ephemeral,
            });
        }

        const targetUser = interaction.options.getUser('member', true);

        await interaction.deferReply({ flags: discord.MessageFlags.Ephemeral });

        const member = await interaction.guild.members.fetch(targetUser.id).catch(() => null);

        if (!member) {
            return interaction.editReply({
                content: 'Этот пользователь не находится на сервере.',
            });
        }

        if (!member.isCommunicationDisabled()) {
            return interaction.editReply({
                content: 'Этот участник не находится в муте.',
            });
        }

        if (!member.moderatable) {
            return interaction.editReply({
                content: 'Недостаточно прав для снятия мута. Проверьте иерархию ролей и права бота.',
            });
        }

        try {
            await member.timeout(null, UNMUTE_REASON);

            logger.info(
                'module_temporary_punish/unmute.js',
                `Unmuted ${targetUser.username} (${targetUser.id}) by ${interaction.user.username} (${interaction.user.id})`,
            );

            return interaction.editReply({
                content: `Мут снят с участника ${member}.`,
            });
        } catch (error) {
            logger.error(
                'module_temporary_punish/unmute.js',
                `Failed to unmute ${targetUser.username} (${targetUser.id}): ${error?.stack ?? error}`,
            );

            return interaction.editReply({
                content: 'Не удалось снять мут с участника.',
            });
        }
    },
};
