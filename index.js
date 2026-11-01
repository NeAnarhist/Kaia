// Подключение модулей
const discord = require('discord.js');
const { token } = require('./config.json');
const { initial_database } = require('./database/dbinit.js');
const testcommand = require('./commands/testslash.js') 

// создание обьекта клиента бота и иницализация бд
console.log(initial_database());
const client = new discord.Client({ intents: [discord.GatewayIntentBits.Guilds] });
client.commands = new discord.Collection();

client.once(discord.Events.ClientReady, (bot) => console.log(`Bot ${bot.user.displayName} is ready.`)); // нет не нейронка писала шатап мазафака

client.commands.set(testcommand.data.name, testcommand)



// Секция тригера слеш команда
client.on(discord.Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName)

    if (!command) return;

    await command.execute(interaction)
})

client.login(token);