const { EmbedBuilder } = require('discord.js');

const sE = () => new EmbedBuilder().setTitle("Успех!").setColor(0x2d2f20).setTimestamp(); // Успех (Зелёный)
const fE = () => new EmbedBuilder().setTitle("Ошибка!").setColor(0x3a0f0f).setTimestamp(); // Провал (Красный)

const vE = () => new EmbedBuilder().setTitle("Голосование!").setColor(0x2d2f20).setDescription("Началось голосование. Подробности Ниже.").setTimestamp();

const messages = {
    s: {
        1: 'Голосование создано.',
        2: 'Голосование завершено.',
        3: 'Ваш голос учтён.',
        4: 'Вы добавили комментарий к досье.'
    },
    f: {
        1: 'Несоразмерное наказание.',
        2: 'А нахуй пойти не хочешь?',
        3: 'Вы не <@&1503820086757036182>.'
    }
};

function embedCall(id, fail = false, time = 0) {
    const description = messages[fail ? 'f' : 's'][id];
    if (!description) return null;

    return (fail ? fE() : sE())
        .setDescription(description)
        .setFooter({ text: `Вывела за ${time.toFixed(2)} мс.` });
}

// Как используется -> 'embeds: embedCall(3, true, performance.now() - start)'

module.exports = { embedCall, votingEmbed: vE };







//
//
//
//
//
//
//
//
//
//
//
//
//
//
// async function handleVote(interaction, dbrequest) {
//     const start = performance.now();
//     if (!getvotingtable.get(interaction.message.id)) {
//         successEmbed.setTitle('Голосование завершено').setDescription('Вы завершили голосование.').setTimestamp()
//             .setFooter({
//                 text: 'Kaia | Голосование',
//                 iconURL: interaction.client.user.displayAvatarURL()
//             });
//         const elapsed = performance.now() - start;
//         successEmbed.setAuthor({ name: 'Я это вывела за ' + elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//         await interaction.reply({ embeds: [successEmbed], flags: discord.MessageFlags.Ephemeral });
//         return null;
//
//     } else if (!interaction.member.roles.cache.has(modrole)) {
//         const start = performance.now();
//         errorEmbed.setTitle('Упс...').setDescription('Вы не комиссар.').setTimestamp()
//             .setFooter({
//                 text: 'Kaia | Голосование',
//                 iconURL: interaction.client.user.displayAvatarURL()
//             });
//         const elapsed = performance.now() - start;
//         errorEmbed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//         await interaction.reply({ embeds: [errorEmbed], flags: discord.MessageFlags.Ephemeral });
//         return null;
//     }
//
//     const user = interaction.user;
//
//     dbrequest.run({ userId: user.id, messageId: interaction.message.id });
//     const votingtable = getvotingtable.get(interaction.message.id);
//     const skipvotes = JSON.parse(votingtable.skipvote);
//     const approve = JSON.parse(votingtable.approve);
//     const refuse = JSON.parse(votingtable.refuse);
//
//     successEmbed.setTitle('Готово!').setDescription('Ваш голос учтён').setTimestamp()
//         .setFooter({
//             text: 'Kaia | Голосование',
//             iconURL: interaction.client.user.displayAvatarURL()
//         });
//
//     const elapsed = performance.now() - start;
//     successEmbed.setAuthor({ name: 'Я это вывела за ' + elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//     await interaction.reply({ embeds: [successEmbed], flags: discord.MessageFlags.Ephemeral });
//
//     const votingEmbed = EmbedBuilder.from(interaction.message.embeds[0]);
//
//     votingEmbed.spliceFields(
//         1, 3,
//         { name: 'За:', value: `${approve.length}`, inline: true },
//         { name: 'Против:', value: `${refuse.length}`, inline: true },
//         { name: 'Пропуск:', value: `${skipvotes.length}`, inline: true }
//     );
//
//     await interaction.message.edit({
//         embeds: [votingEmbed]
//     });
//     return skipvotes;
// }
//
// module.exports = {
//     data: new discord.SlashCommandBuilder().setName('mutevote').setDescription('Voting on the punishment of a server member.')
//         .addStringOption(option => option.setName('rule').setDescription('Choose rule').setRequired(true).addChoices(...choices))
//         .addUserOption(option => option.setName('member').setDescription('Choose member').setRequired(true))
//         .addIntegerOption(option => option.setName('time').setDescription('Choose time'))
//         .addStringOption(option => option.setName('comments').setDescription('Explanation of the punishment'))
//         .addBooleanOption(option => option.setName('ban').setDescription('Ban?'))
//         .addBooleanOption(option => option.setName('remrole').setDescription('Remove role?')),
//     async execute(interaction) {
//         const start1 = performance.now();
//         if (interaction.member.roles.cache.has(modrole)) {
//             const time = interaction.options.getInteger('time') * 3600000; // Я выебу родиона если он не сделает default время для конкретного правила.
//             const member = String(interaction.options.getUser('member').id);
//             const rule = interaction.options.getString('rule');
//             const reason = interaction.options.getString('comments');
//             const ban = interaction.options.getBoolean('ban') ?? false;
//             const removerole = interaction.options.getBoolean('remrole') ?? false;
//
//             const memberObj = interaction.options.getUser('member');
//
//             if (rules[rule].mute < time || rules[rule].ban != ban && rules[rule].ban === false || rules[rule].serious != removerole && rules[rule].serious === false) {
//                 errorEmbed.setTitle('Ашибачка').setDescription('Несоразмерное наказание. (Подсказка для даунов: прочитайте правила.)').setTimestamp()
//                     .setFooter({
//                         text: 'Kaia | Голосование',
//                         iconURL: interaction.client.user.displayAvatarURL()
//                     });
//                 const elapsed = performance.now() - start1;
//                 errorEmbed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//                 await interaction.reply({ embeds: [errorEmbed], flags: discord.MessageFlags.Ephemeral });
//                 return
//             }
//             else if (member === owner_id) {
//                 errorEmbed.setTitle('А нахуй пойти не хочешь?').setDescription('**BIG BROTHER IS WATCHING YOU!**').setTimestamp()
//                     .setFooter({
//                         text: 'Kaia | Голосование',
//                         iconURL: interaction.client.user.displayAvatarURL()
//                     });
//
//                 // embed.setImage('https://cdn.discordapp.com/attachments/1535249965289570326/1567710115258175598/63b8c142-8645-4fa4-add7-7f902392a5da.png?ex=6afb0312&is=6af9b192&hm=1af563b08cfffe2d4d3ee923a42fe36acd1edf7f410ac78fb9e2553606ed541d&')
//                 // Фотка Голяка Родиона
//
//                 const elapsed = performance.now() - start1;
//                 errorEmbed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//                 await interaction.reply({ embeds: [errorEmbed], flags: discord.MessageFlags.Ephemeral });
//
//                 // embed.setImage(false)
//                 return
//             }
//
//             const approvebutton = new discord.ButtonBuilder().setCustomId('mutevote:approve').setLabel('Одобрено').setStyle(discord.ButtonStyle.Success);
//             const refusebutton = new discord.ButtonBuilder().setCustomId('mutevote:refuse').setLabel('Отказано').setStyle(discord.ButtonStyle.Danger);
//             const skiptimebutton = new discord.ButtonBuilder().setCustomId('mutevote:skip').setLabel('Пропустить таймер').setStyle(discord.ButtonStyle.Secondary);
//
//             const row = new discord.ActionRowBuilder().addComponents(approvebutton, refusebutton, skiptimebutton);
//
//             const votingEmbed = new EmbedBuilder().setColor(0x2d2f20).setTitle('Голосование');
//
//             votingEmbed.setThumbnail(memberObj.displayAvatarURL({size: 256}));
//
//             votingEmbed.setDescription("Началось голосование. Подробности Ниже.");
//
//             votingEmbed.addFields(
//                 {
//                     name: 'Подробности:',
//                     value: `Наказать: **<@${memberObj.id}> (@${memberObj.username})**
//                     Длительность: **${time? formatTime(time) : 'С кайфом не указал время.'}**
//                     Причина: **${rule}**.
//                     Комментарий: **${reason}**
//                     Бан: **${ban}**
//                     Снятие: **${removerole}**`
//                 },
//                 {name: 'За: ', value: '0', inline: true},
//                 {name: 'Против: ', value: '0', inline: true},
//                 {name: 'Пропуск: ', value: '0', inline: true},
//             );
//
//             // Родион заставил меня сделать все true/false/null, я не виноват простите.
//             //
//             //                     Комментарий: **${reason ? reason : 'Не указано'}**
//             //                     Бан: **${(ban? 'Да' : 'Нет')}**
//             //                     Снятие: **${(removerole? 'Да' : 'Нет')}**\n\n`
//
//             votingEmbed.setTimestamp()
//             votingEmbed.setFooter({
//                 text: 'Kaia | Голосование',
//                 iconURL: interaction.client.user.displayAvatarURL()
//             });
//
//             const elapsed1 = performance.now() - start1;
//             votingEmbed.setAuthor({ name: 'Я это вывела за ' + elapsed1.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() })
//
//             await interaction.reply({
//                 content: `<@&${modrole}>`,
//                 embeds: [votingEmbed],
//                 components: [row],
//                 allowedMentions: {
//                     roles: [modrole]
//                 }
//             });
//
//             const start2 = performance.now();
//
//             const message = await interaction.fetchReply();
//             const punishment = JSON.stringify({ mute: time, ban: ban, removerole: removerole });
//             dbstartvoting.run(message.id, member, punishment);
//
//             successEmbed.setTitle('Вуаля!').setDescription('Голосование создано.').setTimestamp()
//                 .setFooter({
//                     text: 'Kaia | Голосование',
//                     iconURL: interaction.client.user.displayAvatarURL()
//                 });
//
//             const elapsed2 = performance.now() - start2;
//             successEmbed.setAuthor({ name: 'Я это вывела за ' + elapsed2.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//             await interaction.followUp({
//                 embeds: [successEmbed],
//                 flags: discord.MessageFlags.Ephemeral
//             });
//
//             timers.set(message.id, setTimeout(() => {
//                 finishvoting(message).catch(console.error);
//             }, 86400000));
//         }
//         else {
//             const start = performance.now();
//             errorEmbed.setTitle('Упс...').setDescription('Вы не комиссар.').setTimestamp()
//                 .setFooter({
//                     text: 'Kaia | Голосование',
//                     iconURL: interaction.client.user.displayAvatarURL()
//                 });
//             const elapsed = performance.now() - start;
//             errorEmbed.setAuthor({ name: 'Я это вывела за '+ elapsed.toFixed(2) + ' мс', iconURL: interaction.client.user.displayAvatarURL() });
//
//             await interaction.reply({ embeds: [errorEmbed], flags: discord.MessageFlags.Ephemeral });
//         }
//     },
//     approveExecute: async (interaction) => await handleVote(interaction, updateapprove),
//     refuseExecute: async (interaction) => await handleVote(interaction, updaterefuse),
//     skipExecute: async (interaction) => {
//
//         const skipvotes = await handleVote(interaction, updateskipvote);
//         if (skipvotes?.length === 3) {
//             const timer = timers.get(interaction.message.id);
//             clearTimeout(timer);
//             finishvoting(interaction.message).catch(() => null);
//             timers.delete(interaction.message.id);
//         }
//     }
// }