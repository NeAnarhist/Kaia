// модули
const { db } = require('../../../database/dbinit.js');

// запросы к бд
const selectdoss = db.prepare(`SELECT general_dossier FROM user_general WHERE id = ?`);
const updatedoss = db.prepare(`UPDATE user_general SET general_dossier = ? WHERE id = ?`);

module.exports = {
    selectdoss,
    updatedoss
};
