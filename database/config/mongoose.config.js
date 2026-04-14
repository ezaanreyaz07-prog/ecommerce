const mongoose = require('mongoose');

let isHandlersAttached = false;

const attachEvents = () => {
  if (isHandlersAttached) return;
  isHandlersAttached = true;

  mongoose.connection.on('connected', () => {
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
  });

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB Error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected. Attempting reconnect...');
    setTimeout(() => {
      if (mongoose.connection.readyState === 0) {
        connectDB().catch((err) => console.error('Reconnection failed:', err.message));
      }
    }, 2000);
  });
};

const connectDB = async () => {
  attachEvents();

  if (mongoose.connection.readyState === 1) return mongoose.connection;

  return mongoose.connect(process.env.MONGODB_URI, {
    dbName: process.env.DB_NAME || undefined,
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10
  });
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    console.log('MongoDB disconnected cleanly');
  }
};

module.exports = { connectDB, disconnectDB };
