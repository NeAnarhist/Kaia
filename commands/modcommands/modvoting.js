const { db } = require('../../database/dbinit.js')
const discord = require('discord.js');
const { rules, modrole, banditrole, memberrole, owner_id, guildid } = require('../../config.json');

// переменные
const dbstartvoting = db.prepare(`INSERT INTO voting_table (votemesid, targetuser, punishment) VALUES (?, ?, ?)`);
const dbendvoting = db.prepare(`DELETE FROM voting_table WHERE votemesid = ?`);
const getvotingtable = db.prepare(`SELECT * FROM voting_table WHERE votemesid = ?`);
const choices = Object.keys(rules).map(key => ( { name: key, value: key } ));
const timers = new Map();
const finalizing = new Set();

// гига sql запросы
const updateskipvote = db.prepare(`
    UPDATE voting_table
    SET skipvote = CASE 
    WHEN EXISTS (
        SELECT 1
        FROM json_each(skipvote)
        WHERE value = @userId
    ) THEN (
        SELECT json_group_array(value)
        FROM json_each(skipvote)
        WHERE value != @userId
    ) ELSE (
        SELECT json_insert(json_group_array(value), '$[#]', @userId)
        FROM json_each(skipvote)
    ) END
    WHERE votemesid = @messageId
`);
const updateapprove = db.prepare(`
    UPDATE voting_table
    SET approve = CASE 
    WHEN NOT EXISTS (
        SELECT 1
        FROM json_each(approve)
        WHERE value = @userId
    ) THEN (
        SELECT json_insert(json_group_array(value), '$[#]', @userId)
        FROM json_each(approve)
    ) ELSE approve
    END,
    refuse = CASE
    WHEN NOT EXISTS (
        SELECT 1
        FROM json_each(approve)
        WHERE value = @userId
    ) THEN (
        SELECT json_group_array(value)
        FROM json_each(refuse)
        WHERE value != @userId
    ) ELSE refuse
    END
    WHERE votemesid = @messageId
`);
const updaterefuse = db.prepare(`
    UPDATE voting_table
    SET refuse = CASE 
    WHEN NOT EXISTS (
        SELECT 1
        FROM json_each(refuse)
        WHERE value = @userId
    ) THEN (
        SELECT json_insert(json_group_array(value), '$[#]', @userId)
        FROM json_each(refuse)
    ) ELSE refuse
    END,
    approve = CASE
    WHEN NOT EXISTS (
        SELECT 1
        FROM json_each(refuse)
        WHERE value = @userId
    ) THEN (
        SELECT json_group_array(value)
        FROM json_each(approve)
        WHERE value != @userId
    ) ELSE approve
    END
    WHERE votemesid = @messageId
`);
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

// Функции
async function finishvoting(message, client) {
    const votingtable = getvotingtable.get(message.id);
    if (!votingtable || finalizing.has(message.id)) return
    finalizing.add(message.id);
    const punishment = JSON.parse(votingtable.punishment);
    const memberid = votingtable.targetuser;
    const member = await message.guild.members.fetch(memberid).catch(() => null);
    const approve = JSON.parse(votingtable.approve);
    const guild = client.guilds.cache.get(guildid);
    const moderatorRole = guild.roles.cache.get(modrole);

    if (approve.length === moderatorRole.members.size) {
        if (punishment.ban) {
            try {await message.guild.members.ban(memberid, { reason: 'Наказан комиссарами' });
            } catch (error) { console.error('Бан не выдан, возможно пользователь покинул сервер:', error) }
            
            await message.delete().catch(() => null);
            dbendvoting.run(message.id);
            timers.delete(message.id);
            finalizing.delete(message.id);
            return
        }
        if (member) {
        if (punishment.mute) {
            try {
                await member.timeout(punishment.mute, "Тестовая причина");
            } catch (error) { console.error('Таймаут не выдан, возможно пользователь покинул сервер:', error) }
        }
        if (punishment.removerole) {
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
    data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.')
    .addStringOption(option => option.setName('rule').setDescription('Choose rule').setRequired(true).addChoices(...choices))
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addIntegerOption(option => option.setName('time').setDescription('Choose time'))
    .addBooleanOption(option => option.setName('ban').setDescription('Ban?')),
    async execute(interaction, client) {
        if (interaction.member.roles.cache.has(modrole)) {
            const time = interaction.options.getInteger('time') * 3600000;
            const member = String(interaction.options.getUser('member').id);
            const rule = interaction.options.getString('rule');
            const ban = interaction.options.getBoolean('ban') ?? false;
            const removerole = rules[rule].serious;
            
            if (rules[rule].mute < time || rules[rule].ban != ban && rules[rule].ban === false) {
                await interaction.reply({ content: 'Несоразмерное наказание.', flags: discord.MessageFlags.Ephemeral });
                return
            } else if (member === owner_id) {
                await interaction.reply({ content: 'А нахуй пойти не хочешь?', flags: discord.MessageFlags.Ephemeral });
                return
            }
            
            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            await interaction.reply({
                content: 'Голосов за: 0 Голосов против: 0 Голосов за пропуск: 0',
                components: [row]
            });

            const message = await interaction.fetchReply();
            const punishment = JSON.stringify({ mute: time, ban: ban, removerole: removerole });
            dbstartvoting.run(message.id, member, punishment);
            
            await interaction.followUp({
                content: 'Голосование создано.',
                flags: discord.MessageFlags.Ephemeral
            });
            timers.set(message.id, setTimeout(() => {
                finishvoting(message, client).catch(console.error);
            }, 86400000));
        } else interaction.reply({ content: 'Вы не комиссар.', flags: discord.MessageFlags.Ephemeral });
},
    approveExecute: async (interaction) => await handleVote(interaction, updateapprove),
    refuseExecute: async (interaction) => await handleVote(interaction, updaterefuse),
    skipExecute: async (interaction, client) => {
        
        const skipvotes = await handleVote(interaction, updateskipvote);
        if (skipvotes?.length === 3) {
            const timer = timers.get(interaction.message.id);
            clearTimeout(timer);
            finishvoting(interaction.message, client).catch(() => null);
            timers.delete(interaction.message.id);
            }
    }
}