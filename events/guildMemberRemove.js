const discord = require('discord.js');
const { welcomechannel } = require('../config.json');
const logger = require('../utils/logstandart.js');

module.exports = {
    name: discord.Events.GuildMemberRemove,
    async execute(member) {
        const channel = member.guild.channels.cache.get(welcomechannel);
        const embed = new discord.EmbedBuilder()
            .setColor('#800000')
            .setTitle(`Зиг бай, ${member.user.username}.`)
            .setDescription(`Пользователь ${member.user.tag} покинул сервер.`)
            .setAuthor({ name: member.client.user.username, iconURL: member.client.user.displayAvatarURL() })
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();
        logger.info(`Events`, `User ${member.user.username} left the server`);
        await channel.send({ embeds: [embed] });
    }
}