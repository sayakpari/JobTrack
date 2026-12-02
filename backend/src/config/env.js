/**
 * Loads environment variables from the .env file and exposes them as one
 * typed config object. Everything else in the app imports config from here
 * instead of reading process.env directly – one place to look, one place to change.
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true });

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || '',
  // Allow a comma-separated list, e.g. "http://localhost:5173,https://myapp.com"
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};

config.isProduction = config.nodeEnv === 'production';
config.isTest = config.nodeEnv === 'test';

module.exports = config;
