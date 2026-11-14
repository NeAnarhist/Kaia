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
        const amount = interaction.options.getInteger('amount');
        const target = interaction.options.getUser('user');

        if (!interaction.member.roles.cache.has(modrole)) {
            return interaction.reply({ content: 'You do not have permission to use this command.', ephemeral: true });
        }

        if (target) {
            const messages = (await interaction.channel.messages.fetch({ limit: 100 })).filter(msg => msg.author.id === target.id);
            const deleted = await interaction.channel.bulkDelete(messages, true);
            return interaction.reply(`Successfully deleted ${deleted.size} messages from ${target.tag}!`);
        }

        const deleted = await interaction.channel.bulkDelete(amount, true);
        return interaction.reply(`Successfully deleted ${deleted.size} messages!`);
    }
};