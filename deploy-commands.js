'use strict';
// Модули
const { REST, Routes } = require('discord.js');
const fs = require('node:fs'); // fs - filesystem
const path = require('node:path'); 
const logger = require('./utils/logstandart.js');

// Обьекты и переменные com это commands 
const { token, guildid, botid } = require('./config.json');
const rest = new REST({ version: '10' }).setToken(token);
const comdir = path.resolve(path.join(__dirname, 'commands'));
const comlist = [];

async function deploycommand() {
    commandlist(comdir);
    await rest.put(
        Routes.applicationGuildCommands(botid, guildid),
        { body: comlist }
    );
    logger.succes(`Deploy`, `Registered ${comlist.length} commands.`);
}

function commandlist(dir) {
    const dirfilelist = fs.readdirSync(dir, {withFileTypes: true});

    for (const file of dirfilelist) {  
        if (file.isDirectory()) {
            commandlist(path.join(dir, file.name));                
            continue;
        }
        if (file.isFile() && path.extname(file.name) === '.js') {
            const fileObj = require(path.join(dir, file.name));
            if ('data' in fileObj) {
                const command = require(path.join(dir, file.name));
                comlist.push(command.data);
                logger.info(`Deploy`, `Queued command /${command.data.name} from ${path.relative(comdir, path.join(dir, file.name))}`);
            }
        }
    }
}
deploycommand(comdir).catch((error) => {
    logger.error(`Deploy`, `Failed to register commands: ${error?.stack ?? error}`);
    process.exitCode = 1;
});