// Подключение модулей
const discord = require('discord.js');
const { token } = require('./config.json');
const { initial_database } = require('./database/dbinit.js');
const fs = require('node:fs');
const path = require('node:path');  

// Переменные
const curdir = path.resolve(path.join(__dirname, 'commands'));
const comfilelist = fs.readdirSync(curdir);

// создание обьекта клиента бота и иницализация бд
console.log(initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds] });
client.commands = new discord.Collection();

client.once(discord.Events.ClientReady, (bot) => console.log(`Bot ${bot.user.displayName} is ready.`)); // нет не нейронка писала шатап мазафака

// Цикл регистрации команд в .commands
for (const file of comfilelist) {
    const command = require(path.join(curdir, file));
    client.commands.set(command.data.name, command);
}

// Секция тригера слеш команда
client.on(discord.Events.InteractionCreate, executeCommand);
async function executeCommand(interaction) {
    if (interaction.isChatInputCommand()) { // тригер использования слеш команд
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        await command.execute(interaction);
    }
    if (interaction.isButton()) { // тригер кнопок
        const doublestring = interaction.customId.split(':');
        const command = client.commands.get(doublestring[0]);
        const buttonname = doublestring[1];

        await command[`${buttonname}Execute`](interaction);
    } 
}

client.login(token);