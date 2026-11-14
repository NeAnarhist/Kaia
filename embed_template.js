const discord = require("discord.js");
const { EmbedBuilder } = require('discord.js');

class embed_template { // Заготовка
    constructor(title, desc, author, thumbnail, fields, image, footer) {
        this.exampleEmbed = new EmbedBuilder()
            .setColor(0x2d2f20)
            .setTitle(title)
            // .setURL('https://discord.js.org/')
            .setAuthor(author)
            .setDescription(desc)
            .setThumbnail(thumbnail)
            .addFields(fields)
            .setImage(image)
            .setTimestamp()
            .setFooter(footer);
    }

    get() {
        return this.exampleEmbed
    }
}

module.exports = {embed_template};