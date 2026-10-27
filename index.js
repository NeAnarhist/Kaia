// Подключение модулей
const discord = require('discord.js');
const { token } = require('./token.json');
const {initial_database} = require('./database/dbinit.js');
 
// создание обьекта клиента бота и иницализация бд
console.log(initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds] });


client.once(discord.Events.ClientReady, (bot) => console.log(`Bot ${bot.user.displayName} is ready.`)); // нет не нейронка писала шатап мазафака

client.login(token);