const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const { finishvoting, handleVote, timers, dbstartvoting, updateapprove, updaterefuse, updateskipvote } = require('./processing.js');
const logger = require('../../../utils/logstandart.js');

module.exports = {
    data: new discord.SlashCommandBuilder().setName('amnesty').setDescription('Amnesty for a user')
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addBooleanOption(option => option.setName('full').setDescription('Remove the bandit role?')),
    async execute(interaction, client) {
        if (interaction.member.roles.cache.has(modrole)) {
            const member = String(interaction.options.getUser('member').id);
            const full = interaction.options.getBoolean('full') ?? false;
            
            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            await interaction.reply({
                content: 'Голосов за: 0 Голосов против: 0 Голосов за пропуск: 0',
                components: [row]
            });

            const message = await interaction.fetchReply();
            const modaction = JSON.stringify({ amnesty: { full: full } });
            dbstartvoting.run(message.id, member, modaction);
            
            await interaction.followUp({
                content: 'Голосование создано.',
                flags: discord.MessageFlags.Ephemeral
            });
            timers.set(message.id, setTimeout(() => {
                finishvoting(message, client).catch((error) => 
                    logger.error(`module_voting/amnesty.js`, `Error in finishvoting: ${error?.stack ?? error}`));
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
            finishvoting(interaction.message, client).catch((error) =>
                logger.error(`module_voting/amnesty.js`, `Error in finishvoting: ${error?.stack ?? error}`));
            timers.delete(interaction.message.id);
            }
    }
}