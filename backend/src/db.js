const mongoose = require('mongoose');

let connectingPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectingPromise) return connectingPromise;

  // Local MongoDB is the safe development fallback.
  // In production/Vercel, set MONGODB_URI in Environment Variables.
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dreamspaceit_ecommerce';

  connectingPromise = mongoose
    .connect(uri)
    .then(() => mongoose.connection)
    .finally(() => {
      connectingPromise = null;
    });

  return connectingPromise;
}

module.exports = { connectDB };
