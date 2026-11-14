// Подключение основного модуля бд
const Database = require('better-sqlite3');

// Создание объекта бд через класс Database содержащий Statement
const db = new Database('./database/kaia.db');

function initial_database() { 
    db.pragma('foreign_keys = ON')
    db.exec(`CREATE TABLE IF NOT EXISTS user_general (
        id INTEGER PRIMARY KEY,
        status INTEGER DEFAULT 0 CHECK (status IN (1, 0)),
        login_time INTEGER NOT NULL,
        general_dossier TEXT
        );
        
        CREATE TABLE IF NOT EXISTS events_dossier(
        id INTEGER PRIMARY KEY REFERENCES user_general(id) ON DELETE CASCADE,
        dossier TEXT
        )`);
    console.log(db.pragma('foreign_keys')); // Почему не db.exec()? Потому что db.pragma() возвращает массив с настройками что удобно для отладок.
    return "База данных инициализирована!";
    
}

module.exports = {initial_database, db};

// Родион безграмотное чмо.