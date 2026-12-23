const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth.js');
router.use(auth);

router.post('/', async (req, res) => {
    console.log(req.body);
    res.status(200).send('Success');
})

router.all('/', (req, res) => {
    res.status(404).send('404');
})

module.exports = router;