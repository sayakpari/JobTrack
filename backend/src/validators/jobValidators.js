/**
 * Request validation rules (using express-validator).
 *
 * Validation happens BEFORE the controller runs, so controllers can trust
 * that the data they receive is well-formed.
 */
const { body, param, query } = require('express-validator');
const { JOB_STATUSES, JOB_TYPES, SORT_OPTIONS, FIELD_LIMITS } = require('../constants/job');

const optionalText = (field, label) =>
  body(field)
    .optional({ values: 'null' })
    .isString()
    .withMessage(`${label} must be text`)
    .trim()
    .isLength({ max: FIELD_LIMITS[field] })
    .withMessage(`${label} must be at most ${FIELD_LIMITS[field]} characters`);

const requiredText = (field, label) =>
  body(field)
    .exists({ values: 'falsy' })
    .withMessage(`${label} is required`)
    .bail()
    .isString()
    .withMessage(`${label} must be text`)
    .trim()
    .notEmpty()
    .withMessage(`${label} is required`)
    .isLength({ max: FIELD_LIMITS[field] })
    .withMessage(`${label} must be at most ${FIELD_LIMITS[field]} characters`);

const statusRule = (chain) =>
  chain.isIn(JOB_STATUSES).withMessage(`Status must be one of: ${JOB_STATUSES.join(', ')}`);

const idParam = [param('id').isMongoId().withMessage('Invalid job application id')];

/** Used for both POST (create) and PUT (full update). */
const jobBodyRules = [
  requiredText('company', 'Company name'),
  requiredText('position', 'Job title'),
  optionalText('location', 'Location'),
  optionalText('salary', 'Salary'),
  optionalText('notes', 'Notes'),
  body('jobType')
    .optional()
    .isIn(JOB_TYPES)
    .withMessage(`Job type must be one of: ${JOB_TYPES.join(', ')}`),
  statusRule(body('status').optional()),
  body('appliedDate')
    .optional()
    .isISO8601()
    .withMessage('Application date must be a valid date (YYYY-MM-DD)')
    .toDate(),
  body('jobLink')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Job link must be text')
    .trim()
    .if((value) => value !== '') // an empty string means "no link" and is allowed
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Job link must be a valid URL starting with http:// or https://')
    .isLength({ max: FIELD_LIMITS.jobLink })
    .withMessage(`Job link must be at most ${FIELD_LIMITS.jobLink} characters`),
];

const createJobRules = jobBodyRules;
const updateJobRules = [...idParam, ...jobBodyRules];
const updateStatusRules = [
  ...idParam,
  statusRule(body('status').exists().withMessage('Status is required').bail()),
];

const listJobsRules = [
  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search text must be at most 100 characters'),
  statusRule(query('status').optional({ values: 'falsy' })),
  query('sort')
    .optional({ values: 'falsy' })
    .isIn(Object.keys(SORT_OPTIONS))
    .withMessage(`Sort must be one of: ${Object.keys(SORT_OPTIONS).join(', ')}`),
];

module.exports = {
  idParam,
  createJobRules,
  updateJobRules,
  updateStatusRules,
  listJobsRules,
};
