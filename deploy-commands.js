'use strict';
// Модули
const { REST, Routes } = require('discord.js');
const fs = require('node:fs'); // fs - filesystem
const path = require('node:path'); 

// Обьекты и переменные com это commands 
const { token, guildid, botid } = require('./config.json');
const rest = new REST({ version: '10' }).setToken(token);
const curdir = path.resolve(path.join(__dirname, 'commands'));
const comfilelist = fs.readdirSync(curdir);

async function deploycommand() {
    const comlist = [];

    for (const file of comfilelist) {
        const { data } = require(path.join(curdir, file));
        comlist.push(data.toJSON());
    }
    await rest.put(
        Routes.applicationGuildCommands(botid, guildid),
        { body: comlist }
    );
    console.log('Команды зарегестрированы.');
}

deploycommand()