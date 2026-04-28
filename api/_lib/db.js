const mongoose = require('mongoose');

let cachedDb = null;

async function connectToDatabase() {
  // Check if we have a connection and it's currently active (readyState 1 = connected)
  if (cachedDb && mongoose.connection.readyState === 1) {
    return cachedDb;
  }
  
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is missing.');
  }

  // Prevent connection hanging in serverless environment
  const db = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    bufferCommands: false,
  });
  
  cachedDb = db;
  return db;
}

module.exports = { connectToDatabase };
