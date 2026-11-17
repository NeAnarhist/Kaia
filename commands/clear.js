const discord = require('discord.js');
const { rules, modrole } = require('../config.json');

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
            .setDescription('churka to clear')
            .setRequired(false)),

    async execute(interaction) {
        let amount = interaction.options.getInteger('amount');
        const target = interaction.options.getUser('user');

        if (!interaction.member.roles.cache.has(modrole)) {
            return interaction.reply({ content: 'У вас нет прав', flags: discord.MessageFlags.Ephemeral});
        }

        if (target) { // Если все таки указали челабеса
            const messages = (await interaction.channel.messages.fetch({ limit: 100 })).filter(msg => msg.author.id === target.id).first(amount);
            await interaction.channel.bulkDelete(messages, false);
            return interaction.reply({ content: `Удалено ${messages.length} сообщений от ${target.tag}`, flags: discord.MessageFlags.Ephemeral });
        } 
        if (!target) { // ну и если не указали жертву
            const deleted = await interaction.channel.bulkDelete(amount, false);
            return interaction.reply({ content: `Удалено ${deleted.size} сообщений`, flags: discord.MessageFlags.Ephemeral });
        }
    }
}