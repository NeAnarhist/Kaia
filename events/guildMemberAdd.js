const discord = require('discord.js');
const path = require('node:path');
const { db } = require('../database/dbinit.js');
const { welcomechannel, memberrole } = require('../config.json');
const logger = require('../utils/logstandart.js');
const getmemroles = db.prepare(`SELECT role_status FROM user_general WHERE id = ?`);
const insertmember = db.prepare(`INSERT OR IGNORE INTO user_general (id, login_time) VALUES (?, ?)`);

const logname = path.relative(path.join(__dirname, '..'), __filename);

module.exports = {
    name: discord.Events.GuildMemberAdd,
    async execute(member) {
        logger.info(logname, `User ${member.user.username} (${member.id}) joined the server`);

        insertmember.run(member.id, member.joinedTimestamp);
        const channel = member.guild.channels.cache.get(welcomechannel);
        const roles = JSON.parse(getmemroles.get(member.id).role_status);
        const embed = new discord.EmbedBuilder()
            .setColor('#005000')
            .setTitle(`Зиг хайль с вами ${member.user.username}.`)
            .setDescription(`Добро пожаловать в коммуну, ${member}.`)
            .setAuthor({ name: member.client.user.username, iconURL: member.client.user.displayAvatarURL() })
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();

        await member.roles.add(roles);
        logger.info(logname, `Assigned roles [${roles.join(', ')}] to ${member.user.username} (${member.id})`);

        if (!channel) {
            logger.warn(logname, `Welcome channel ${welcomechannel} was not found, skipping welcome message`);
        } else {
            await channel.send({ embeds: [embed] });
            logger.info(logname, `Welcome message sent for ${member.user.username} (${member.id})`);
        }
    }
}
