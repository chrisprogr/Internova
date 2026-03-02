const mongoose = require('mongoose');

const MAX_RETRIES = 5;
const BASE_DELAY = 3000; // 3 seconds

const connectDB = async (attempt = 1) => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✦ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`✦ MongoDB connection failed (attempt ${attempt}/${MAX_RETRIES}): ${error.message}`);

    if (error.message.includes('whitelist') || error.message.includes('Could not connect')) {
      console.error('  ↳ Tip: Make sure your current IP is whitelisted in MongoDB Atlas.');
      console.error('    Go to Atlas → Network Access → Add IP Address → "Allow Access from Anywhere" (for dev).');
    }

    if (attempt < MAX_RETRIES) {
      const delay = BASE_DELAY * attempt;
      console.log(`  ↳ Retrying in ${delay / 1000}s...`);
      await new Promise((r) => setTimeout(r, delay));
      return connectDB(attempt + 1);
    }

    console.error('✦ All MongoDB connection attempts failed. Server will stay running but DB features are unavailable.');
    // Don't call process.exit(1) — keep the server alive so it can respond with errors
  }
};

module.exports = connectDB;
