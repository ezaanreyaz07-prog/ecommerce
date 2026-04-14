module.exports = {
  accessSecret: process.env.JWT_SECRET,
  refreshSecret: process.env.JWT_REFRESH_SECRET,
  accessExpire: process.env.JWT_EXPIRE || '7d',
  refreshExpire: process.env.JWT_REFRESH_EXPIRE || '30d'
};
