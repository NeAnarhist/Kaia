// модули
const { db } = require('../../../database/dbinit.js');

// запросы к бд
const ensureUser = db.prepare(`INSERT OR IGNORE INTO user_general (id, login_time) VALUES (?, ?)`);
const insertEventDossier = db.prepare(`
    INSERT INTO events_dossier (user_id, author_id, event_date, dossier)
    VALUES (?, ?, ?, ?)
`);
const deleteEventDossier = db.prepare(`
    DELETE FROM events_dossier
    WHERE id = ? AND author_id = ?
`);

// Гарантирует наличие пользователя в user_general и добавляет запись в events_dossier
const addEventDossier = db.transaction((userId, loginTime, authorId, eventDate, dossier) => {
    ensureUser.run(userId, loginTime);
    insertEventDossier.run(userId, authorId, eventDate, dossier);
});

module.exports = {
    addEventDossier,
    deleteEventDossier
};
