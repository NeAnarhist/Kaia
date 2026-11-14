const { db } = require('../../database/dbinit.js')
const discord = require('discord.js');
const { rules, modrole, banditrole, memberrole } = require('../../config.json');

// переменные
const dbstartvoting = db.prepare(`INSERT INTO voting_table (votemesid, targetuser, punishment) VALUES (?, ?, ?)`);
const dbendvoting = db.prepare(`DELETE FROM voting_table WHERE votemesid = ?`);
const getpunishment = db.prepare(`SELECT punishment FROM voting_table WHERE votemesid = ?`);
const gettargetuser = db.prepare(`SELECT targetuser FROM voting_table WHERE votemesid = ?`);
const getapprove = db.prepare(`SELECT approve FROM voting_table WHERE votemesid = ?`);
const getrefuse = db.prepare(`SELECT refuse FROM voting_table WHERE votemesid = ?`);
const getskipvote = db.prepare(`SELECT skipvote FROM voting_table WHERE votemesid = ?`);
const choices = Object.keys(rules).map(key => ( { name: key, value: key } ));
const timers = new Map();

// Функции
async function finishvoting(message) {
    const row = getpunishment.get(message.id);
    if (!row) return
    const punishment = JSON.parse(row.punishment);
    const memberid = gettargetuser.get(message.id).targetuser;
    const member = await message.guild.members.fetch(memberid).catch(() => null);

    if (punishment.ban) {
        await message.guild.members.ban(memberid, { reason: 'Наказан комиссарами' });
        await message.delete().catch(() => null);
        dbendvoting.run(message.id);
        timers.delete(message.id);
        return
    }
    if (punishment.mute) {
        try {
            await member.timeout(punishment.mute, "Тестовая причина");
        } catch (error) { console.error('Таймаут не выдан, возможно пользователь покинул сервер:', error) }
    }
    if (punishment.removerole) {
        try {
            await member.roles.remove(memberrole, 'Роль забрана по решению комиссаров');
            await member.roles.add(banditrole, 'Роль выдана ро решению комиссаров');
        } catch (error) { console.error('Роль не убрана, возможно пользователь покинул сервер.' , error) }
    }
    await message.delete().catch(() => null);
    dbendvoting.run(message.id);
    timers.delete(message.id);
}

module.exports = {
    data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.')
    .addStringOption(option => option.setName('rule').setDescription('Choose rule').setRequired(true).addChoices(...choices))
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addIntegerOption(option => option.setName('time').setDescription('Choose time'))
    .addBooleanOption(option => option.setName('ban').setDescription('Ban?'))
    .addBooleanOption(option => option.setName('remrole').setDescription('Remove role?')),
    async execute(interaction) {
        if (interaction.member.roles.cache.has(modrole)) {
            const time = interaction.options.getInteger('time') * 3600000;
            const member = String(interaction.options.getUser('member').id);
            const rule = interaction.options.getString('rule');
            const ban = interaction.options.getBoolean('ban') ?? false;
            const removerole = interaction.options.getBoolean('remrole') ?? false;

            if (rules[rule].mute < time || rules[rule].ban != ban && rules[rule].ban === false || rules[rule].serious != removerole && rules[rule].serious === false) {
                interaction.reply({ content: 'Несоразмерное наказание.', flags: discord.MessageFlags.Ephemeral });
                return
            }
            
            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            await interaction.reply({
                content: 'тест 2',
                components: [row]
            });

            const message = await interaction.fetchReply();
            const punishment = JSON.stringify({ mute: time, ban: ban, removerole: removerole });
            dbstartvoting.run(message.id, member, punishment);
            
            await interaction.followUp({
                content: 'Голосование создано.',
                flags: discord.MessageFlags.Ephemeral
            });
            timers.set(message.id , setTimeout(finishvoting, 10000, message));
    } else interaction.reply({ content: 'Вы не комиссар.', flags: discord.MessageFlags.Ephemeral });
},
    approveExecute: (interaction) => interaction.reply('Тест1'),
    refuseExecute: (interaction) => interaction.reply('Тест1'),
    skipExecute: (interaction) => {
        if (!getpunishment.get(interaction.message.id)) {interaction.reply({ content: 'Голосование завершено.', flags: discord.MessageFlags.Ephemeral });
            return
    }
        const timer = timers.get(interaction.message.id);
        clearTimeout(timer);
        finishvoting(interaction.message).catch(() => null);
        timers.delete(interaction.message.id);
    },

}