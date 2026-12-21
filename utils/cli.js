const readline = require('node:readline');
const { db } = require('../database/dbinit');
const logger = require('./logstandart')

function startCLI() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    function ask() {
        rl.question('Enter your SQL code: ', (query) => {
            try {
                db.exec(query);
                if (query.split(' ')[0] === 'SELECT'){
                    const data = db.prepare(query).all();
                    logger.cli('CLI', 'Request completed:')
                    console.table(data);
                    ask();
                } else {
                    logger.cli('CLI', 'Request completed.');
                    ask();
                }
            } catch(error) {
                logger.error('CLI', `Request cancel: ${error}`);
                ask();
            }
        });
    }

    ask();
}

module.exports = startCLI;