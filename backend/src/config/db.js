/**
 * MongoDB connection logic (via Mongoose).
 *
 * The server can start even when MONGODB_URI is missing – it will simply
 * answer job requests with "503 Service Unavailable" until a database is
 * configured. This makes it easy to develop before MongoDB Atlas is set up.
 */
const mongoose = require('mongoose');

// Reject unknown fields in query filters (extra protection against query injection).
mongoose.set('strictQuery', true);
mongoose.set('sanitizeFilter', true);

/** Returns true when the URI looks like a placeholder copied from .env.example. */
function isPlaceholderUri(uri) {
  return /<username>|<password>|<cluster-host>/.test(uri);
}

async function connectDB(uri) {
  if (!uri || isPlaceholderUri(uri)) {
    console.warn(
      '\n⚠️  MONGODB_URI is not configured.\n' +
        '   The API will start, but /api/jobs endpoints return 503 until you\n' +
        '   add a real connection string to backend/.env (see .env.example).\n'
    );
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    // Never print the full URI – it contains the password.
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    return false;
  }
}

/** 1 === "connected" in Mongoose's readyState enum. */
function isDBConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDBConnected };
