const Redis = require('ioredis');

let redis;

const connectRedis = () => {
  if (redis) return redis;

  redis = new Redis(process.env.REDIS_URL, {
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: true
  });

  redis.on('connect', () => console.log('Redis connected'));
  redis.on('error', (err) => console.error('Redis error:', err.message));

  return redis;
};

const disconnectRedis = async () => {
  if (redis) {
    await redis.quit();
    redis = null;
    console.log('Redis disconnected cleanly');
  }
};

const redisKeys = {
  blacklist: (tokenHash) => `blacklist:${tokenHash}`,
  ratelimit: (ip) => `ratelimit:${ip}`,
  cart: (userId) => `cart:${userId}`,
  product: (productId) => `product:${productId}`,
  adminDashboardStats: 'admin:dashboard:stats',
  reset: (email) => `reset:${email}`
};

module.exports = { connectRedis, disconnectRedis, redisKeys };
