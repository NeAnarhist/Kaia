const { db } = require('../../../database/dbinit.js')
const discord = require('discord.js');

module.exports = {
    data: new discord.SlashCommandBuilder().setName('amnesty')
}