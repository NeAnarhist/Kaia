const { REST, Routes } = require('discord.js');
const { token, guildid, botid } = require('./token.json')
const rest = new REST({ version: '10' }).setToken(token);

const testcommand = require('./commands/testslash.js');

async function deploycommand() {
    await rest.put(
        Routes.applicationGuildCommands(botid, guildid),
        { body: [testcommand.data.toJSON()] }
    );

    console.log('Ну вроде работает');
}

deploycommand()