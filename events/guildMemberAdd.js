const discord = require('discord.js');
const { db } = require('../database/dbinit.js');
const { welcomechannel, memberrole } = require('../config.json');
const getmemroles = db.prepare(`SELECT role_status FROM user_general WHERE id = ?`);
const insertmember = db.prepare(`INSERT OR IGNORE INTO user_general (id, login_time) VALUES (?, ?)`);

module.exports = {
    name: discord.Events.GuildMemberAdd,
    async execute(member) {
        insertmember.run(member.id, member.joinedTimestamp);
        const channel = member.guild.channels.cache.get(welcomechannel);
        const roles = JSON.parse(getmemroles.get(member.id).role_status);
        const embed = new discord.EmbedBuilder()
            .setColor('#005000')
            .setTitle(`Зиг хайль с вами, ${member.user.username}.`)
            .setDescription(`Добро пожаловать в коммуну, ${member}.`)
            .setAuthor({ name: member.client.user.username, iconURL: member.client.user.displayAvatarURL() })
            .setThumbnail(member.user.displayAvatarURL())
            .setTimestamp();
        if (roles.length === 0) {
            await member.roles.add(memberrole);
        } else {
            await member.roles.add(roles);
        }
        await channel.send({ embeds: [embed] });
    }
}