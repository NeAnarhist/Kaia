const discord = require('discord.js');
const logger = require('../../../utils/logstandart.js');
const { rules, modrole, owner_id } = require('../../../config.json');
const { finishvoting, handleVote, timers, dbstartvoting, updateapprove, updaterefuse, updateskipvote } = require('./processing.js');

const { embedCall } = require('../../../utils/embed.js');

const { buildVotingEmbed } = require('./processing.js');

// переменные
const choices = Object.keys(rules).map(key => ( { name: key, value: key } ));

module.exports = {
    data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.')
    .addStringOption(option => option.setName('rule').setDescription('Choose rule').setRequired(true).addChoices(...choices))
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addIntegerOption(option => option.setName('time').setDescription('Choose time'))
    .addBooleanOption(option => option.setName('ban').setDescription('Ban?'))
    .addStringOption(option => option.setName('extra_comments').setDescription('Extra comments you want to add?')),
    async execute(interaction, client) {
        const start = performance.now();
        if (interaction.member.roles.cache.has(modrole)) {
            const time = interaction.options.getInteger('time') * 3600000;
            const member = String(interaction.options.getUser('member').id);
            const rule = interaction.options.getString('rule');
            const ban = interaction.options.getBoolean('ban') ?? false;
            const removerole = rules[rule].serious;
            const extra_comments = interaction.options.getString('extra_comments');

            if (rules[rule].mute < time || rules[rule].ban != ban && rules[rule].ban === false) {
                await interaction.reply({ embeds: [embedCall(1, true, performance.now() - start)], flags: discord.MessageFlags.Ephemeral });
                return;
            } else if (member === owner_id) {
                await interaction.reply({ embeds: [embedCall(2, true, performance.now() - start)], flags: discord.MessageFlags.Ephemeral });
                return;
            }
            
            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            const target = interaction.options.getUser('member');

            const modaction = JSON.stringify({ mute: time, ban: ban, removerole: removerole, rule: rule});

            await interaction.deferReply();

            await interaction.editReply({
                embeds: [buildVotingEmbed(
                    target,
                    modaction,
                    interaction.client,
                    performance.now() - start,
                    extra_comments
                )],
                components: [row]
            });

            const message = await interaction.fetchReply();
            dbstartvoting.run(message.id, member, modaction);
            
            await interaction.followUp({
                embeds: [embedCall(1, false, performance.now() - start)],
                flags: discord.MessageFlags.Ephemeral
            });
            timers.set(message.id, setTimeout(() => {
                finishvoting(message, client).catch((error) => 
                    logger.error(`module_voting/modvoting.js`, `Error in finishvoting: ${error?.stack ?? error}`));
            }, 86400000));
        } else return interaction.reply({ embeds: [embedCall(3, true, performance.now() - start)], flags: discord.MessageFlags.Ephemeral });
    },
    approveExecute: async (interaction) => await handleVote(interaction, updateapprove),
    refuseExecute: async (interaction) => await handleVote(interaction, updaterefuse),
    skipExecute: async (interaction, client) => {
        
        const skipvotes = await handleVote(interaction, updateskipvote);
        if (skipvotes?.length === 3) {
            const timer = timers.get(interaction.message.id);
            clearTimeout(timer);
            finishvoting(interaction.message, client).catch((error) =>
                logger.error(`module_voting/modvoting.js`, `Error in finishvoting: ${error?.stack ?? error}`));
            timers.delete(interaction.message.id);
        }
    }
};