const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');

const { app }= require('./app.js');

const options = {
    key: fs.readFileSync(path.join(__dirname, '../certs/private-key.pem')),
    cert: fs.readFileSync(path.join(__dirname, '../certs/certificate.pem'))
};

function startServer() {
    const server = https.createServer(options, app);

    server.listen(3000, () => {
        console.log('API started on port 3000');
    });

    return server;
}

module.exports = { startServer };