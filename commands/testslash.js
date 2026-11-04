const discord = require('discord.js');

module.exports = {
	data: new discord.SlashCommandBuilder().setName('zig').setDescription('boba'),
	async execute(interaction) {
		const testbutton = new discord.ButtonBuilder().setCustomId('zig:testbutton').setLabel('Тригер').setStyle(discord.ButtonStyle.Danger);

		const row = new discord.ActionRowBuilder().addComponents(testbutton);
		await interaction.reply({
			content: 'Hail',
			components: [row]
		});
	},
	testbuttonExecute: (interaction) => interaction.reply('бебеебе'),
};