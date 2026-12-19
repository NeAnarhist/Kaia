const discord = require('discord.js');
const { modrole } = require('../../../config.json');
const { finishvoting, handleVote, timers, dbstartvoting, updateapprove, updaterefuse, updateskipvote } = require('./processing.js');
const logger = require('../../../utils/logstandart.js');

const { embedCall } = require('../../../utils/embed.js');

const { buildVotingEmbed } = require('./processing.js');

module.exports = {
    data: new discord.SlashCommandBuilder().setName('amnesty').setDescription('Amnesty for a user')
    .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
    .addBooleanOption(option => option.setName('full').setDescription('Remove the bandit role?'))
    .addStringOption(option => option.setName('extra_comments').setDescription('Any explanation you want to add??')),
    async execute(interaction, client) {
        const start = performance.now();
        if (interaction.member.roles.cache.has(modrole)) {
            const member = String(interaction.options.getUser('member').id);
            const full = interaction.options.getBoolean('full') ?? false;

            const extra_comments = interaction.options.getString('extra_comments');

            const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
            const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
            const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);

            const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);

            const target = interaction.options.getUser('member');
            const modaction = JSON.stringify({ amnesty: { full: full } });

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
                    logger.error(`module_voting/amnesty.js`, `Error in finishvoting: ${error?.stack ?? error}`));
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
                logger.error(`module_voting/amnesty.js`, `Error in finishvoting: ${error?.stack ?? error}`));
            timers.delete(interaction.message.id);
        }
    }
};