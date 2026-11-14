const discord = require('discord.js');

module.exports = {
    data: new discord.SlashCommandBuilder()
    .setName('clear')
    .setDescription('Clears messages')
    .addIntegerOption((option) => option
    .setName('amount')
    .setDescription('Amount of messages')
    .setRequired(true))
    .setMinValue(1)
    .setMaxValue(100)
    .setUserOption((option) => option
    .setName('user')
    .setDescription('churka to clear')
    .setRequired(false));

    async execute(interaction) {
        const amount = interaction.options.getInteger('amount');
        const target = interaction.options.getUser('user');
        if (interaction.member.roles.cache.has(modrole)) {
            if (!target) {
                const deleted = await interaction.channel.bulkDelete(amount, true);
                interaction.reply(`Successfully deleted ${deleted.size} messages!`);
                return
            }
        } else {
            
        };
    };
};