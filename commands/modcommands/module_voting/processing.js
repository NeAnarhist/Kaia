// модули
const { db } = require('../../../database/dbinit.js');
const { EmbedBuilder, MessageFlags } = require('discord.js');
const logger = require('../../../utils/logstandart.js');
const { modrole, banditrole, memberrole, guildid } = require('../../../config.json');
const { embedCall } = require('../../../utils/embed.js');

// переменные
const dbendvoting = db.prepare(`DELETE FROM mod_voting_table WHERE votemesid = ?`);
const getvotingtable = db.prepare(`SELECT * FROM mod_voting_table WHERE votemesid = ?`);
const dbstartvoting = db.prepare(`INSERT INTO mod_voting_table (votemesid, targetuser, mod_action) VALUES (?, ?, ?)`);
const timers = new Map();
const finalizing = new Set();

const selectdoss = db.prepare(`SELECT general_dossier FROM user_general WHERE id = ?`); // Для досье конкретно в этом файле

function buildVotingEmbed(member, action, client, elapsed = 0, extra_comments) {
    const data = typeof action === 'string' ? JSON.parse(action) : action;
    const user = member.user ?? member;

    const dossier = selectdoss.get(user.id)?.general_dossier ?? '';

    const embed = new EmbedBuilder()
        .setColor(0x2d2f20)
        .setTitle('Голосование')
        .setThumbnail(user.displayAvatarURL({ size: 256 }))
        .setDescription(`Подробности:\n- Досье: ${dossier}\n- Доп. Комм.: ${extra_comments}`)
        .setTimestamp()
        .setFooter({
            text: 'Kaia | Голосование',
            iconURL: client.user.displayAvatarURL()
        })
        .setAuthor({
            name: `Обработано за ${elapsed.toFixed(2)} мс`,
            iconURL: client.user.displayAvatarURL()
        });

    const actionData = data.amnesty ? data.amnesty : data;
    const actionLine = data.amnesty
        ? `Амнистировать: **<@${user.id}> (@${user.username})**`
        : `Наказать: **<@${user.id}> (@${user.username})**`;
    const details = [
        actionLine,
        ...Object.entries(actionData).map(([key, value]) => key === 'mute'
            ? `**${key}**: ${value ? `${value / 3600000} ч.` : value}`
            : `**${key}**: ${value}`)
    ].join('\n');

    embed.addFields(
        { name: 'Приговор:', value: details },
        { name: 'За:', value: '0', inline: true },
        { name: 'Против:', value: '0', inline: true },
        { name: 'Пропуск:', value: '0', inline: true }
    );

    return embed;
}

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
        WHERE value != @memRoleId
    ) END
    WHERE id = @userId
`);
const updateskipvote = db.prepare(`
    UPDATE mod_voting_table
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
    UPDATE mod_voting_table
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
    UPDATE mod_voting_table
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
const dbremovebanditrole = db.prepare(`
    UPDATE user_general
    SET role_status = (
        SELECT json_insert(json_group_array(value), '$[#]', @memRoleId)
        FROM json_each(role_status)
        WHERE value != @roleId
    )
    WHERE id = @userId
`);

// функции
async function finishvoting(message, client) {
    const votingtable = getvotingtable.get(message.id);
    if (!votingtable || finalizing.has(message.id)) return;
    finalizing.add(message.id);
    const modaction = JSON.parse(votingtable.mod_action);
    const memberid = votingtable.targetuser;
    const member = await message.guild.members.fetch(memberid).catch(() => null);
    const approve = JSON.parse(votingtable.approve);
    const guild = client.guilds.cache.get(guildid);
    const moderatorRole = guild.roles.cache.get(modrole);

    if (approve.length === moderatorRole.members.size) {
        if (modaction.ban) {
            try {
                await message.guild.members.ban(memberid, { reason: 'Наказание по решению комиссаров' });
            } catch (error) {
                logger.error('Voting', `Failed to ban user ${memberid}: ${error?.stack ?? error}`);
            }
    
            await message.delete().catch(() => null);
            dbendvoting.run(message.id);
            timers.delete(message.id);
            finalizing.delete(message.id);
            return;
        }
        if (modaction.amnesty) { // ну да я на вайбкодил и что вы мне сделаете?
            try {
                // разбан работает по ID и не требует присутствия участника на сервере
                await guild.members.unban(memberid, 'Амнистия: бан снят').catch((error) => {
                    logger.error('Voting', `Failed to unban user ${memberid}: ${error?.stack ?? error}`);
                });

                if (modaction.amnesty.full) {
                    if (member) {
                        try {
                            await member.roles.add(memberrole, 'Роль выдана по решению комиссаров');
                            await member.roles.remove(banditrole, 'Роль снята по решению комиссаров');
                        } catch (error) {
                            logger.error('Voting', `Failed to switch roles for user ${memberid}: ${error?.stack ?? error}`);
                        }
                    }
                    // запись в БД чистим независимо от того, на сервере ли участник
                    dbremovebanditrole.run({ roleId: banditrole, userId: memberid, memRoleId: memberrole });
                }

                if (member) {
                    await member.timeout(null, 'Амнистия: таймаут снят');
                } else {
                    logger.warn('Voting', `Amnesty: user ${memberid} is not on the server, skipping roles and timeout`);
                }
            } catch (error) {
                logger.error('Voting', `Amnesty failed for user ${memberid}: ${error?.stack ?? error}`);
            }

            await message.delete().catch(() => null);
            dbendvoting.run(message.id);
            timers.delete(message.id);
            finalizing.delete(message.id);
            return;
        }
        if (member) {
            if (modaction.mute) {
                try {
                    await member.timeout(modaction.mute, 'Ограничение по решению комиссаров');
                } catch (error) {
                    logger.error('Voting', `Failed to apply timeout to user ${memberid}: ${error?.stack ?? error}`);
                }
            }
            if (modaction.removerole) {
                try {
                    await member.roles.remove(memberrole, 'Роль снята по решению комиссаров');
                    await member.roles.add(banditrole, 'Роль выдана по решению комиссаров');
                    dbsetrole.run({ roleId: banditrole, userId: memberid, memRoleId: memberrole });
                } catch (error) {
                    logger.error('Voting', `Failed to update roles for user ${memberid}: ${error?.stack ?? error}`);
                }
            }
        }
    }
    await message.delete().catch(() => null);
    dbendvoting.run(message.id);
    timers.delete(message.id);
    finalizing.delete(message.id);
}

async function handleVote(interaction, dbrequest) {
    const start = performance.now();

    if (!getvotingtable.get(interaction.message.id)) {
        await interaction.reply({ embeds: [embedCall(2, false, performance.now() - start)], flags: MessageFlags.Ephemeral });
        return null;
    } else if (!interaction.member.roles.cache.has(modrole)) {
        await interaction.reply({ embeds: [embedCall(3, true, performance.now() - start)], flags: MessageFlags.Ephemeral });
        return null;
    }

    const user = interaction.user;

    dbrequest.run({ userId: user.id, messageId: interaction.message.id });
    const votingtable = getvotingtable.get(interaction.message.id);
    const skipvotes = JSON.parse(votingtable.skipvote);
    const approve = JSON.parse(votingtable.approve);
    const refuse = JSON.parse(votingtable.refuse);

    await interaction.reply({ embeds: [embedCall(3, false, performance.now() - start)], flags: MessageFlags.Ephemeral });
    const votingEmbed = EmbedBuilder.from(interaction.message.embeds[0]);

    votingEmbed.spliceFields(
        1, 3,
        { name: 'За:', value: String(approve.length), inline: true },
        { name: 'Против:', value: String(refuse.length), inline: true },
        { name: 'Пропуск:', value: String(skipvotes.length), inline: true }
    );

    await interaction.message.edit({
        embeds: [votingEmbed]
    });
    return skipvotes;
}

module.exports = {
    finishvoting,
    handleVote,
    buildVotingEmbed,
    timers,
    dbstartvoting,
    updateapprove,
    updaterefuse,
    updateskipvote
};