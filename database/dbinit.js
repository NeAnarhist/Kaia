// модули
const Database = require('better-sqlite3');
const logger = require('../utils/logstandart.js');

// Создание обьекта бд через класс Database содержащий Statement
const db = new Database('./database/kaia.db');

function initial_database() { 
    db.pragma('foreign_keys = ON');
    db.exec(`CREATE TABLE IF NOT EXISTS user_general (
        id TEXT PRIMARY KEY,
        role_status TEXT DEFAULT '["1333216732365717625"]',
        login_time INTEGER NOT NULL,
        general_dossier TEXT DEFAULT ''
        );
        
        CREATE TABLE IF NOT EXISTS events_dossier(
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL REFERENCES user_general(id) ON DELETE CASCADE,
        author_id TEXT NOT NULL,
        event_date INTEGER,
        dossier TEXT NOT NULL
        );
        
        CREATE TABLE IF NOT EXISTS mod_voting_table(
        votemesid TEXT PRIMARY KEY,
        targetuser TEXT NOT NULL,
        mod_action TEXT NOT NULL,
        approve TEXT DEFAULT '[]',
        refuse TEXT DEFAULT '[]',
        skipvote TEXT DEFAULT '[]'
        );
        DELETE FROM mod_voting_table;
        `);
    logger.info(`Database`, JSON.stringify(db.pragma('foreign_keys'))); // Почему не db.exec()? Потомучто db.pragma() возвращает масив с настройками что удобно для отладок.
    return "Database has been initialized.";
    
}

module.exports = {initial_database, db};