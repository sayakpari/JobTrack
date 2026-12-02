/**
 * Runs after the express-validator rules. If any rule failed, it stops the
 * request and responds with 400 Bad Request and a list of field errors.
 */
const { validationResult, matchedData } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(req, _res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    // Only report the first error per field to keep messages readable.
    const errors = result
      .array({ onlyFirstError: true })
      .map((error) => ({ field: error.path, message: error.msg }));
    return next(new ApiError(400, 'Validation failed', errors));
  }

  // Keep ONLY fields that have validation rules. Unknown fields such as
  // "_id" or "createdAt" sent by a client are silently dropped (mass-assignment protection).
  req.validatedBody = matchedData(req, { locations: ['body'] });
  req.validatedQuery = matchedData(req, { locations: ['query'] });
  return next();
}

module.exports = validate;
