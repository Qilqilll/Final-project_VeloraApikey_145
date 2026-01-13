const sequelize = require('../config/sequelize');
const User = require('./user.model');
const Song = require('./song.model');
const ApiKey = require('./apiKey.model');
const ApiUsage = require('./apiUsage.model');

const db = {
    sequelize,
    User,
    Song,
    ApiKey,
    ApiUsage
};

module.exports = db;
