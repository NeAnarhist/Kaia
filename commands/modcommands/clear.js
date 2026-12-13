const discord = require('discord.js');
const { modrole } = require('../../config.json');

module.exports = {
    data: new discord.SlashCommandBuilder()
        .setName('clear')
        .setDescription('Clears messages')
        .addIntegerOption((option) => option
            .setName('amount')
            .setDescription('Amount of messages')
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(100))
        .addUserOption((option) => option
            .setName('user')
            .setDescription('User to clear')
            .setRequired(false)),

    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');
        const target = interaction.options.getUser('user');
        if (!interaction.member.roles.cache.has(modrole)) {
            return interaction.reply({ content: 'Недостаточно прав.', flags: discord.MessageFlags.Ephemeral});
        }
        await interaction.deferReply({ flags: discord.MessageFlags.Ephemeral });
        if (!target) { // Если не указали челабеса
            const deleted = await interaction.channel.bulkDelete(amount, true);
            return interaction.editReply({ content: `Удалено ${deleted.size} сообщений` });
        } else { // Если указали челабеса
            const messages = (await interaction.channel.messages.fetch({ limit: 100 })).filter(msg => msg.author.id === target.id).first(amount);
            await interaction.channel.bulkDelete(messages, true);
            return interaction.editReply({ content: `Удалено ${messages.length} сообщений от ${target.tag}` });
        }
    }
};