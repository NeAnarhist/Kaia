const { db } = require('../../database/dbinit.js')
const discord = require('discord.js');

module.exports = {
    data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.'),
    async execute(interaction) {
        const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
        const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
        const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

        const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

        await interaction.reply({
            content: 'тест 1',
            components: [row]
        });
        const message = await interaction.fetchReply();
    },
    approveExecute: (interaction) => interaction.reply('Тест1'),
    refuseExecute: (interaction) => interaction.reply('Тест1'),
    skipExecute: (interaction) => interaction.reply('Тест1'),

}