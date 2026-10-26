// Подключение модулей
const discord = require('discord.js')
const Database = require('better-sqlite3');
const { token } = require('./token.json')

// создание обьекта клинта бота и базы даных
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds] });
const db = new Database('bot.db');

client.once(discord.Events.ClientReady, (bot) => console.log(`Bot ${bot.user.displayName} is ready.`)); // нет не нейронка писала шатап мазафака

client.login(token);