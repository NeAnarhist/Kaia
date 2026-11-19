// модули
const { db } = require('../../../database/dbinit.js')
const discord = require('discord.js');
const { modrole, banditrole, memberrole, guildid } = require('../../../config.json');

// переменные
const dbendvoting = db.prepare(`DELETE FROM mod_voting_table WHERE votemesid = ?`);
const getvotingtable = db.prepare(`SELECT * FROM mod_voting_table WHERE votemesid = ?`);
const timers = new Map();
const finalizing = new Set();

// гига sql запросы
const dbsetrole = db.prepare(`
    UPDATE user_general
    SET role_status = CASE 
    WHEN EXISTS (
        SELECT 1
        FROM json_each(role_status)
        WHERE value = @roleId
    ) THEN role_status
    ELSE (
        SELECT json_insert(json_group_array(value), '$[#]', @roleId)
        FROM json_each(role_status)
    ) END
    WHERE id = @userId
`);

// функции
async function finishvoting(message, client) {
    const votingtable = getvotingtable.get(message.id);
    if (!votingtable || finalizing.has(message.id)) return
    finalizing.add(message.id);
    const modaction = JSON.parse(votingtable.mod_action);
    const memberid = votingtable.targetuser;
    const member = await message.guild.members.fetch(memberid).catch(() => null);
    const approve = JSON.parse(votingtable.approve);
    const guild = client.guilds.cache.get(guildid);
    const moderatorRole = guild.roles.cache.get(modrole);

    if (approve.length === moderatorRole.members.size) {
        if (modaction.ban) {
            try {await message.guild.members.ban(memberid, { reason: 'Наказан комиссарами' });
            } catch (error) { console.error('Бан не выдан, возможно пользователь покинул сервер:', error) }
            
            await message.delete().catch(() => null);
            dbendvoting.run(message.id);
            timers.delete(message.id);
            finalizing.delete(message.id);
            return
        }
        if (member) {
        if (modaction.mute) {
            try {
                await member.timeout(modaction.mute, "Тестовая причина");
            } catch (error) { console.error('Таймаут не выдан, возможно пользователь покинул сервер:', error) }
        }
        if (modaction.removerole) {
            try {
                await member.roles.remove(memberrole, 'Роль забрана по решению комиссаров');
                await member.roles.add(banditrole, 'Роль выдана ро решению комиссаров');
                dbsetrole.run({ roleId: banditrole, userId: memberid });
            } catch (error) { console.error('Роль не убрана, возможно пользователь покинул сервер.' , error) }
        }
    }
}
    await message.delete().catch(() => null);
    dbendvoting.run(message.id);
    timers.delete(message.id);
    finalizing.delete(message.id);
}

async function handleVote(interaction, dbrequest) {
    if (!getvotingtable.get(interaction.message.id)) { await interaction.reply({ content: 'Голосование завершено.', flags: discord.MessageFlags.Ephemeral });
        return null;
    } else if (!interaction.member.roles.cache.has(modrole)) { await interaction.reply({ content: 'Вы не комиссар.', flags: discord.MessageFlags.Ephemeral });
    return null;
}
    const user = interaction.user;

    dbrequest.run({ userId: user.id, messageId: interaction.message.id });
    const votingtable = getvotingtable.get(interaction.message.id);
    const skipvotes = JSON.parse(votingtable.skipvote);
    const approve = JSON.parse(votingtable.approve);
    const refuse = JSON.parse(votingtable.refuse);

    await interaction.reply({ content: 'Ваш голос учтен.', flags: discord.MessageFlags.Ephemeral })
    await interaction.message.edit({ content: `Голосов за: ${approve.length} Голосов против: ${refuse.length} Голосов за пропуск: ${skipvotes.length}`})
    return skipvotes
}

module.exports = {
    finishvoting,
    handleVote,
    timers
}