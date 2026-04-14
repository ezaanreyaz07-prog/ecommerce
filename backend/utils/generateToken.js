const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

const generateAccessToken = (payload) => jwt.sign(payload, jwtConfig.accessSecret, { expiresIn: jwtConfig.accessExpire });

const generateRefreshToken = (payload) => jwt.sign(payload, jwtConfig.refreshSecret, { expiresIn: jwtConfig.refreshExpire });

module.exports = { generateAccessToken, generateRefreshToken };
