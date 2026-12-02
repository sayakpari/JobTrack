/**
 * Blocks database routes with a clear 503 message when MongoDB is not
 * connected (for example before MONGODB_URI has been configured).
 */
const { isDBConnected } = require('../config/db');
const ApiError = require('../utils/ApiError');

function requireDatabase(_req, _res, next) {
  if (!isDBConnected()) {
    return next(
      new ApiError(503, 'Database is not connected. Set MONGODB_URI in backend/.env and restart the server.')
    );
  }
  return next();
}

module.exports = requireDatabase;
