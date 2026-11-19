const { db } = require('../../../database/dbinit.js')
const discord = require('discord.js');
const { rules, modrole, banditrole, memberrole, owner_id, guildid } = require('../../../config.json');
const { finishvoting, handleVote, timers } = require('./processing.js')
// переменные
const dbstartvoting = db.prepare(`INSERT INTO mod_voting_table (votemesid, targetuser, mod_action) VALUES (?, ?, ?)`);
const choices = Object.keys(rules).map(key => ( { name: key, value: key } ));

// гига sql запросы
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
            const modaction = JSON.stringify({ mute: time, ban: ban, removerole: removerole });
            dbstartvoting.run(message.id, member, modaction);
            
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