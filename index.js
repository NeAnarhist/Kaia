// Подключение модулей
const discord = require('discord.js');
const { token, guildid } = require('./config.json');
const { initial_database } = require('./database/dbinit.js');
const logger = require('./utils/logstandart.js');
const fs = require('node:fs');
const path = require('node:path');  

// Переменные
const comdir = path.resolve(path.join(__dirname, 'commands'));
const eventsPath = path.join(__dirname, 'events');

// создание обьекта клиента бота и иницализация бд
logger.succes(`Database`, initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds, discord.GatewayIntentBits.GuildMembers] });
client.commands = new discord.Collection();

client.once(discord.Events.ClientReady, async (bot) => { 
    const guild = client.guilds.cache.get(guildid);
    await guild.members.fetch().catch(console.error);
    await guild.roles.fetch().catch(console.error);

    logger.succes(`Kernel`, `Bot ${bot.user.displayName} is ready.`);
})
// Рекурсивная функция регистрации команд в .commands
function reg_command(dir) {
    const dirfilelist = fs.readdirSync(dir, {withFileTypes: true});
        for (const file of dirfilelist) {
            
            if (file.isDirectory()) {
                reg_command(path.join(dir, file.name));
                continue;
            }

            if (file.isFile() && path.extname(file.name) === '.js') {
                const fileObj = require(path.join(dir, file.name));
                if ('data' in fileObj) client.commands.set(fileObj.data.name, fileObj);
                logger.info(`Kernel`, `Command ${file.name} is registered.`)
            }
        }
    }
// Секция тригера слеш команда
client.on(discord.Events.InteractionCreate, executeCommand);
async function executeCommand(interaction) {
    if (interaction.isChatInputCommand()) { // тригер использования слеш команд
        const command = client.commands.get(interaction.commandName);
        if (!command) return;

        await command.execute(interaction, client).catch((error) => console.log(error));
    }
    if (interaction.isButton()) { // тригер кнопок
        const doublestring = interaction.customId.split(':');
        const command = client.commands.get(doublestring[0]);
        const buttonname = doublestring[1];

        await command[`${buttonname}Execute`](interaction, client).catch((error) => console.log(error));
    } 
}
// Секция тригера ивентов
function reg_events(dir) {
    const eventFiles = fs.readdirSync(dir, {withFileTypes: true});
    for (const file of eventFiles) {

        if (file.isDirectory()) {
            reg_events(path.join(dir, file.name));
            continue;        
        }

        if (file.isFile() && path.extname(file.name) === '.js') {
            const event = require(path.join(dir, file.name));
            if ('name' in event) {
                if (event.once === true) {
                    client.once(event.name, (...args) => event.execute(...args).catch((error) => console.log(error)));
                } else {
                    client.on(event.name, (...args) => event.execute(...args).catch((error) => console.log(error)));
                }
                logger.info(`Kernel`, `Event ${event.name} is registered.`);
            }
        }
    }
}
reg_command(comdir);
reg_events(eventsPath);
client.login(token);