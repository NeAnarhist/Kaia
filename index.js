// Подключение модулей
const discord = require('discord.js');
const { token } = require('./config.json');
const { initial_database } = require('./database/dbinit.js');
const fs = require('node:fs');
const path = require('node:path');  

// Переменные
const comdir = path.resolve(path.join(__dirname, 'commands'));

// создание обьекта клиента бота и иницализация бд
console.log(initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds] });
client.commands = new discord.Collection();

client.once(discord.Events.ClientReady, (bot) => console.log(`Bot ${bot.user.displayName} is ready.`)); // нет не нейронка писала шатап мазафака

// Рекурсивная функция регистрации команд в .commands
function reg_command(dir) {
    const dirfilelist = fs.readdirSync(dir, {withFileTypes: true});
        for (const file of dirfilelist) {
            
            if (file.isDirectory()) {
                reg_command(path.join(dir, file.name));
                continue;
            }
            const command = require(path.join(dir, file.name));
            client.commands.set(command.data.name, command);
        }
    }
// Секция тригера слеш команда
client.on(discord.Events.InteractionCreate, executeCommand);
async function executeCommand(interaction) {
    if (interaction.isChatInputCommand()) { // тригер использования слеш команд
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        await command.execute(interaction, client);
    }
    if (interaction.isButton()) { // тригер кнопок
        const doublestring = interaction.customId.split(':');
        const command = client.commands.get(doublestring[0]);
        const buttonname = doublestring[1];

        await command[`${buttonname}Execute`](interaction, client);
    } 
}

reg_command(comdir);
client.login(token);