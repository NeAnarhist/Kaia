const express = require('express');
const minecraftRouter = require('../routes/minMessage.js');

const app = express();

app.use(express.json());
app.use('/api/minecraft', minecraftRouter);

app.all('/', (req, res) => {
    res.status(404).send('404');
})

module.exports = { app };