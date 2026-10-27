// Подключение основго модуля бд
const Database = require('better-sqlite3');

// Создание обьекта бд через класс Database содержащий Statement
const db = new Database('kaia.db');

function initial_database() { 
    db.exec(`CREATE TABLE IF NOT EXISTS user_general (
        id INTEGER PRIMARY KEY,
        status INTEGER NOT NULL CHECK (status IN (1, 0)),
        login_time INTEGER NOT NULL,
        general_dossier TEXT
        );
        
        CREATE TABLE IF NOT EXISTS events_dossier(
        id INTEGER PRIMARY KEY,
        dossier TEXT
        )`);
    return "База данных инициализирована!"
    
}

module.exports = {initial_database, db};