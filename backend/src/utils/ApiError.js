/**
 * An Error that carries an HTTP status code. Throw it from a controller and
 * the central error handler will turn it into a JSON response.
 *
 *   throw new ApiError(404, 'Job application not found');
 */
class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

module.exports = ApiError;
