const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const logger = require('../../../utils/logstandart.js');

const MUTE_DURATION = 24 * 60 * 60 * 1000; // 1 day
const MUTE_REASON = 'Временное ограничение общения.';

module.exports = {
    data: new discord.SlashCommandBuilder()
        .setName('mute')
        .setDescription('Timeouts a member for one day')
        .addUserOption((option) => option
            .setName('member')
            .setDescription('Member to mute')
            .setRequired(true)),

    async execute(interaction) {
        if (!interaction.member?.roles?.cache.has(modrole)) {
            return interaction.reply({
                content: 'Недостаточно прав.',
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

        if (!member.moderatable) {
            return interaction.editReply({
                content: 'Недостаточно прав для ограничения этого участника. Проверьте иерархию ролей и права бота.',
            });
        }

        try {
            await member.timeout(MUTE_DURATION, MUTE_REASON);

            logger.info(
                'module_temporary_punish/mute.js',
                `Muted ${targetUser.username} (${targetUser.id}) for 1 day by ${interaction.user.username} (${interaction.user.id})`,
            );

            return interaction.editReply({
                content: `Участник ${member} ограничен в общении на 1 день.`,
            });
        } catch (error) {
            logger.error(
                'module_temporary_punish/mute.js',
                `Failed to mute ${targetUser.username} (${targetUser.id}): ${error?.stack ?? error}`,
            );

            return interaction.editReply({
                content: 'Не удалось применить ограничение к участнику.',
            });
        }
    },
};
