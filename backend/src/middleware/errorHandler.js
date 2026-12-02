/**
 * Centralized error handling.
 *
 * Any error thrown in a route/controller (including inside async functions –
 * Express 5 catches rejected promises automatically) ends up here, and is
 * converted into a consistent JSON response:
 *
 *   { "success": false, "message": "...", "errors": [ ... ] }
 */
const mongoose = require('mongoose');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

/** Handles requests to routes that do not exist. */
function notFound(req, _res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/** Converts known library errors into ApiErrors with the right status code. */
function normalizeError(err) {
  if (err instanceof ApiError) return err;

  // Malformed JSON body sent by the client
  if (err.type === 'entity.parse.failed') {
    return new ApiError(400, 'Request body contains invalid JSON');
  }
  if (err.type === 'entity.too.large') {
    return new ApiError(413, 'Request body is too large');
  }
  // e.g. an invalid ObjectId reached a query
  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(400, `Invalid value for ${err.path}`);
  }
  // Mongoose schema validation failed
  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, 'Validation failed', errors);
  }

  return new ApiError(500, 'Something went wrong on the server');
}

// Express recognizes error handlers by their 4 arguments, so "next" must stay.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  const apiError = normalizeError(err);

  // Log unexpected errors (bugs, crashes) with their stack trace for debugging.
  // Errors we threw on purpose (ApiError) are expected and need no stack trace.
  if (apiError.statusCode >= 500 && !(err instanceof ApiError) && !config.isTest) {
    console.error(err);
  }

  const response = { success: false, message: apiError.message };
  if (apiError.details) response.errors = apiError.details;

  res.status(apiError.statusCode).json(response);
}

module.exports = { notFound, errorHandler };
