const discord = require('discord.js');

module.exports = {
	data: new discord.SlashCommandBuilder().setName('zig').setDescription('boba'),
	async execute(interaction) {
		await interaction.reply('Hail');
	},
};