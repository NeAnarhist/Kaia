const { db } = require('../../database/dbinit.js')
const discord = require('discord.js');
const { rules, modrole, banditrole, memberrole, owner_id } = require('../../config.json');
const {EmbedBuilder} = require("discord.js");

const { formatTime } = require('../../modules/formatTime');

// переменные
const dbstartvoting = db.prepare(`INSERT INTO voting_table (votemesid, targetuser, punishment) VALUES (?, ?, ?)`);
const dbendvoting = db.prepare(`DELETE FROM voting_table WHERE votemesid = ?`);
const getvotingtable = db.prepare(`SELECT * FROM voting_table WHERE votemesid = ?`)
const choices = Object.keys(rules).map(key => ( { name: key, value: key } ));
const timers = new Map();
const finalizing = new Set();

const embed = new EmbedBuilder()
    // .setColor(0x2d2f20)
    // .setTitle("Досье | " + member.displayName + ' (@' + user.username + ')')
    // .setDescription("**Основные Роли:**  " + important_roles + '\n\n**Второстепенные Роли:**  ' + secondary_roles)
    // .setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })
    // .setThumbnail(user.avatarURL({ size: 2048 }))
    // .addFields({ name: 'Время на сервере: ', value: formatTime(Date.now() - joinedAt.getTime()) })
    // .setImage(null)
    // .setTimestamp()
    // .setFooter({
    //     text: 'Kaia | Досье',
    //     iconURL: interaction.client.user.displayAvatarURL()
    // });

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
`)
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
`)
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
`)

// Функции
async function finishvoting(message) {
    const votingtable = getvotingtable.get(message.id);
    if (!votingtable || finalizing.has(message.id)) return
    finalizing.add(message.id);
    const punishment = JSON.parse(votingtable.punishment);
    const memberid = votingtable.targetuser;
    const member = await message.guild.members.fetch(memberid).catch(() => null);
    const approve = JSON.parse(votingtable.approve);

    if (approve.length === 3) {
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
                await member.roles.add(banditrole, 'Роль выдана по решению комиссаров');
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
    const start = performance.now();
    if (!getvotingtable.get(interaction.message.id)) {
        embed.setColor(0x2d2f20)
        embed.setTitle('Голосование завершено')
        embed.setDescription('Вы завершили голосование.')

        embed.setTimestamp()
        embed.setFooter({
            text: 'Kaia | Голосование',
            iconURL: interaction.client.user.displayAvatarURL()
        });
        const elapsed = performance.now() - start;
        embed.setAuthor({ name: 'Я это вывела за ' + elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

        await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral });
        return null;
    } else if (!interaction.member.roles.cache.has(modrole)) {
        const start = performance.now();
        embed.setColor(0x3a0f0f)
        embed.setTitle('Упс...')
        embed.setDescription('Вы не комиссар.')

        embed.setTimestamp()
        embed.setFooter({
            text: 'Kaia | Голосование',
            iconURL: interaction.client.user.displayAvatarURL()
        });
        const elapsed = performance.now() - start;
        embed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

        await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral });
        return null;
    }

    const user = interaction.user;

    dbrequest.run({ userId: user.id, messageId: interaction.message.id });
    const votingtable = getvotingtable.get(interaction.message.id);
    const skipvotes = JSON.parse(votingtable.skipvote);
    const approve = JSON.parse(votingtable.approve);
    const refuse = JSON.parse(votingtable.refuse);

    embed.setColor(0x2d2f20)
    embed.setTitle('Готово!')
    embed.setDescription('Ваш голос учтён')

    embed.setTimestamp()
    embed.setFooter({
        text: 'Kaia | Голосование',
        iconURL: interaction.client.user.displayAvatarURL()
    });

    const elapsed = performance.now() - start;
    embed.setAuthor({ name: 'Я это вывела за ' + elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

    await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral })

    const votingEmbed = EmbedBuilder.from(interaction.message.embeds[0]);

    votingEmbed.spliceFields(
        0, 3,
        { name: 'За:', value: `${approve.length}`, inline: true },
        { name: 'Против:', value: `${refuse.length}`, inline: true },
        { name: 'Пропуск:', value: `${skipvotes.length}`, inline: true }
    );

    await interaction.message.edit({
        embeds: [votingEmbed]
    });
    return skipvotes
}

module.exports = {
    data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.')
    .addStringOption(option => option.setName('rule').setDescription('Choose rule').setRequired(true).addChoices(...choices))
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addIntegerOption(option => option.setName('time').setDescription('Choose time'))
    .addBooleanOption(option => option.setName('ban').setDescription('Ban?'))
    .addBooleanOption(option => option.setName('remrole').setDescription('Remove role?')),
    async execute(interaction) {
        const start1 = performance.now();
        if (interaction.member.roles.cache.has(modrole)) {
            const time = interaction.options.getInteger('time') * 3600000;
            const member = String(interaction.options.getUser('member').id);
            const rule = interaction.options.getString('rule');
            const ban = interaction.options.getBoolean('ban') ?? false;
            const removerole = interaction.options.getBoolean('remrole') ?? false;

            const memberObj = interaction.options.getUser('member');

            embed.setColor(0x3a0f0f)

            if (rules[rule].mute < time || rules[rule].ban != ban && rules[rule].ban === false || rules[rule].serious != removerole && rules[rule].serious === false) {
                embed.setTitle('Ашибачка')
                embed.setDescription('Несоразмерное наказание. (Подсказка для даунов: прочитайте правила.)')

                embed.setTimestamp()
                embed.setFooter({
                    text: 'Kaia | Голосование',
                    iconURL: interaction.client.user.displayAvatarURL()
                });
                const elapsed = performance.now() - start1;
                embed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

                await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral });
                return
            }
            else if (member === owner_id) {
                embed.setTitle('А нахуй пойти не хочешь?')
                embed.setDescription('**BIG BROTHER IS WATCHING YOU!**')

                embed.setTimestamp()
                embed.setFooter({
                    text: 'Kaia | Голосование',
                    iconURL: interaction.client.user.displayAvatarURL()
                });

                // embed.setImage('https://cdn.discordapp.com/attachments/1535249965289570326/1567710115258175598/63b8c142-8645-4fa4-add7-7f902392a5da.png?ex=6afb0312&is=6af9b192&hm=1af563b08cfffe2d4d3ee923a42fe36acd1edf7f410ac78fb9e2553606ed541d&')
                // Фотка Голяка Родиона

                const elapsed = performance.now() - start1;
                embed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

                await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral });

                // embed.setImage(false)
                return
            }

            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            const votingEmbed = new EmbedBuilder().setColor(0x2d2f20).setTitle('Голосование')

            votingEmbed.setDescription(`Мут **${memberObj.displayName} (@${memberObj.username})**\nНа **${formatTime(time)}** \nза **${rule}**.\nБан? : ${ban}\nСнятие? : ${removerole}\n\n`)
            votingEmbed.setThumbnail(memberObj.displayAvatarURL())

            votingEmbed.addFields(
                {name: 'За: ', value: '0', inline: true},
                {name: 'Против: ', value: '0', inline: true},
                {name: 'Пропуск: ', value: '0', inline: true},
            )

            votingEmbed.setTimestamp()
            votingEmbed.setFooter({
                text: 'Kaia | Голосование',
                iconURL: interaction.client.user.displayAvatarURL()
            });

            const elapsed1 = performance.now() - start1;
            votingEmbed.setAuthor({ name: 'Я это вывела за ' + elapsed1.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

            await interaction.reply({
                embeds: [votingEmbed],
                components: [row]
            });

            const start2 = performance.now();

            const message = await interaction.fetchReply();
            const punishment = JSON.stringify({ mute: time, ban: ban, removerole: removerole });
            dbstartvoting.run(message.id, member, punishment);

            embed.setColor(0x2d2f20)
            embed.setTitle('Вуаля!')
            embed.setDescription('Голосование создано.')

            embed.setTimestamp()
            embed.setFooter({
                text: 'Kaia | Голосование',
                iconURL: interaction.client.user.displayAvatarURL()
            });

            const elapsed2 = performance.now() - start2;
            embed.setAuthor({ name: 'Я это вывела за ' + elapsed2.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

            await interaction.followUp({
                embeds: [embed],
                flags: discord.MessageFlags.Ephemeral
            });

            timers.set(message.id, setTimeout(() => {
                finishvoting(message).catch(console.error);
            }, 86400000));
        }
        else {
            const start = performance.now();
            embed.setColor(0x3a0f0f)
            embed.setTitle('Упс...')
            embed.setDescription('Вы не комиссар.')

            embed.setTimestamp()
            embed.setFooter({
                text: 'Kaia | Голосование',
                iconURL: interaction.client.user.displayAvatarURL()
            });
            const elapsed = performance.now() - start;
            embed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })

            await interaction.reply({ embeds: [embed], flags: discord.MessageFlags.Ephemeral });
        }
},
    approveExecute: async (interaction) => await handleVote(interaction, updateapprove),
    refuseExecute: async (interaction) => await handleVote(interaction, updaterefuse),
    skipExecute: async (interaction) => {

        const skipvotes = await handleVote(interaction, updateskipvote);
        if (skipvotes?.length === 3) {
            const timer = timers.get(interaction.message.id);
            clearTimeout(timer);
            finishvoting(interaction.message).catch(() => null);
            timers.delete(interaction.message.id);
            }
    }
}