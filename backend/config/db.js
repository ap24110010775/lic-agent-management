const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod = null;

const connectDB = async () => {
  try {
    let dbUri = process.env.MONGO_URI;

    try {
      // Try local/cloud DB first, with a short timeout
      const conn = await mongoose.connect(dbUri, { serverSelectionTimeoutMS: 2000 });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
      console.log(`Local MongoDB not found. Starting in-memory database...`);
      mongod = await MongoMemoryServer.create();
      dbUri = mongod.getUri();
      const conn = await mongoose.connect(dbUri);
      console.log(`In-Memory MongoDB Connected (Temporary Data)`);
    }
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
