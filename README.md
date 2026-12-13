```text
.======================================================================.
||                                                                    ||
||   ███████╗ ██████╗ ██████╗ ██╗  ██╗  ███╗   ███╗███████╗           ||
||   ██╔════╝██╔═══██╗██╔══██╗██║ ██╔╝  ████╗ ████║██╔════╝           ||
||   █████╗  ██║   ██║██████╔╝█████╔╝   ██╔████╔██║█████╗             ||
||   ██╔══╝  ██║   ██║██╔══██╗██╔═██╗   ██║╚██╔╝██║██╔══╝             ||
||   ██║     ╚██████╔╝██║  ██║██║  ██╗  ██║ ╚═╝ ██║███████╗           ||
||   ╚═╝      ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝  ╚═╝     ╚═╝╚══════╝           ||
||                                                                    ||
'======================================================================'
```

<div align="center">

### 🌸 A modular Discord moderation bot

*Built for a unique community-driven moderation system.*

![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-Library-5865F2?style=for-the-badge&logo=discord&logoColor=white)
![License: GPL-3.0](https://img.shields.io/badge/License-GPL--3.0-ff69b4?style=for-the-badge&logo=gnu&logoColor=white)

</div>

---

## 🌷 01 — About

Kaia is a Discord bot designed to support a rather unique moderation system developed specifically for our server.

> [!IMPORTANT]
> Kaia is not intended to be distributed through the standard Discord bot invitation system. Anyone interested in using it can fork the repository and deploy their own instance.

---

## 🧩 02 — Features

| Feature | Description |
|:--|:--|
| 🗳️ **Moderator Voting** | A voting system that allows moderators to collectively issue punishments. All votes must be unanimous for a decision to pass. |
| 🕊️ **Amnesty** | A command for granting amnesty to users. |
| 🧹 **Chat Cleanup** | A command for clearing messages from a channel. |
| 📁 **User Dossier** | A command that provides a brief dossier containing information about a server member. |
| 🔔 **Server Events** | Notifications triggered when a member joins or leaves the server. |

## 🚀 03 — Self-Hosting

To deploy Kaia on your own Discord server:

1. 🤖 Create a new application in the [Discord Developer Portal](https://discord.com/developers/applications), configure it as a bot, and set up the required permissions and intents.
2. 🍴 Fork this repository.
3. 📝 Edit `configDEMO.json` to match your server's configuration, then rename it to `config.json`.
4. 🌐 Modify the bot's response localization directly in the source code. *(Localization may be moved to a separate configuration file in the future.)*
5. 📦 Install the required Node.js dependencies.
6. 🔧 Run `deploy-commands.js` to register the slash commands.
7. ▶️ Start the bot by running `index.js`.

---

## 🛠️ 04 — Customization

Kaia features a **modular architecture**, allowing you to remove any commands or features you don't need.

Each command is an independent module. To remove unwanted functionality, simply delete the corresponding file — no additional code changes are required.

---

## 🏆 05 — LARP AWARDS

> 🥇 **a2nam** — awarded for introducing the project's first legacy code.

---