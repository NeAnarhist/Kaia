// Подключение модулей
const discord = require('discord.js');
const { token, guildid } = require('./config.json');
const { initial_database } = require('./database/dbinit.js');
const logger = require('./utils/logstandart.js');
const fs = require('node:fs');
const path = require('node:path');
const cli = require('./utils/cli.js');
const { startServer } = require('./api/src/server.js')
 
// Переменные
const comdir = path.resolve(path.join(__dirname, 'commands'));
const eventsPath = path.join(__dirname, 'events');

// создание обьекта клиента бота и иницализация бд
logger.succes(`Database`, initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds, discord.GatewayIntentBits.GuildMembers] });
client.commands = new discord.Collection();

client.once(discord.Events.ClientReady, async (bot) => { 
    const guild = client.guilds.cache.get(guildid);
    if (!guild) {
        logger.error(`Kernel`, `Guild ${guildid} was not found`);
        return;
    }

    await guild.members.fetch().catch((error) => {
        logger.error(`Kernel`, `Failed to fetch guild members: ${error?.stack ?? error}`);
    });
    await guild.roles.fetch().catch((error) => {
        logger.error(`Kernel`, `Failed to fetch guild roles: ${error?.stack ?? error}`);
    });

    logger.succes(`Kernel`, `Bot ${bot.user.displayName} is ready.`);
    cli();
});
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
                if ('data' in fileObj) {
                    client.commands.set(fileObj.data.name, fileObj);
                    logger.info(`Kernel`, `Command ${fileObj.data.name} is registered.`);
                }
            }
        }
    }
// Секция тригера слеш команда
client.on(discord.Events.InteractionCreate, async (interaction) => {
    try {
        await executeCommand(interaction);
    } catch (error) {
        const context = interaction.commandName ?? interaction.customId;
        logger.error(`Kernel`, `Interaction ${context} failed: ${error?.stack ?? error}`);
    }
});

async function executeCommand(interaction) {
    if (interaction.isChatInputCommand()) { // тригер использования слеш команд
        const command = client.commands.get(interaction.commandName);
        if (!command) {
            logger.warn(`Kernel`, `Unknown command: ${interaction.commandName}`);
            return;
        }

        await command.execute(interaction, client);
        return;
    }

    if (interaction.isButton()) { // тригер кнопок
        const [commandName, buttonName] = interaction.customId.split(':');
        const command = client.commands.get(commandName);
        const handler = command?.[`${buttonName}Execute`];

        if (typeof handler !== 'function') {
            logger.warn(`Kernel`, `Unknown button handler: ${interaction.customId}`);
            return;
        }

        await handler(interaction, client);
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
            const eventPath = path.relative(__dirname, path.join(dir, file.name));
            const event = require(path.join(dir, file.name));
            if ('name' in event) {
                const handler = async (...args) => {
                    try {
                        await event.execute(...args);
                    } catch (error) {
                        logger.error(eventPath, `Event ${event.name} failed: ${error?.stack ?? error}`);
                    }
                };

                if (event.once === true) client.once(event.name, handler);
                else client.on(event.name, handler);

                logger.info(eventPath, `Event ${event.name} is registered.`);
            }
        }
    }
}
reg_command(comdir);
reg_events(eventsPath);
startServer();

client.login(token).catch((error) => {
    logger.error(`Kernel`, `Failed to log in: ${error?.stack ?? error}`);
    process.exitCode = 1;
});