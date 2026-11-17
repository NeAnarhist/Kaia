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
            return interaction.reply({ content: 'У вас нет прав', ephemeral: true });
        }

        if (target) { // Если все таки указали челабеса то используется этот метод удаления сообщений
            const messages = (await interaction.channel.messages.fetch({ limit: 100 })).filter(msg => msg.author.id === target.id);
            for (const message of messages.values()) {
                if (amount <= 0) break;
                await message.delete();
                amount--;
            }
        } // ну и если не указали жертву то используется более быстрый метод, НООО не видит сообщение старше 14 дней
        if (!target) {
            let deleted = await interaction.channel.bulkDelete(amount, true);
            return interaction.reply(`Успешно удалила ${deleted.size} сообщений`);
        }
    }
}