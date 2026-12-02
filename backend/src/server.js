/**
 * Entry point: connects to MongoDB, then starts the HTTP server.
 * Run with "npm run dev" (auto-restart on changes) or "npm start".
 */
const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config/env');
const { connectDB } = require('./config/db');

async function start() {
  await connectDB(config.mongodbUri);

  const server = app.listen(config.port, () => {
    console.log(`🚀 JobTrack API running at http://localhost:${config.port}/api (${config.nodeEnv})`);
  });

  // Graceful shutdown: finish open requests and close the DB connection on Ctrl+C.
  const shutdown = async (signal) => {
    console.log(`\n${signal} received – shutting down...`);
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
