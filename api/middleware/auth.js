const { MINECRAFT_API_TOKEN } = require('../../config.json');

function auth(req, res, next) {
    const token = req.headers.authorization;

    if (!token || token !== MINECRAFT_API_TOKEN) {
        return res.status(401).json({
            error: 'Unauthorized'
        });
    }

    next();
}

module.exports = { auth };