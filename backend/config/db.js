const mongoose = require('mongoose');

async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) {
    throw new Error('MONGO_URI is not configured');
  }

  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri);
  return connection;
}

module.exports = connectDB;
