/**
 * Job routes – maps HTTP method + URL to validation rules and a controller.
 *
 *   GET    /api/jobs             list (search / filter / sort)
 *   GET    /api/jobs/stats       dashboard statistics
 *   GET    /api/jobs/:id         one application
 *   POST   /api/jobs             create
 *   PUT    /api/jobs/:id         update all fields
 *   PATCH  /api/jobs/:id/status  update status only
 *   DELETE /api/jobs/:id         delete
 */
const express = require('express');
const validate = require('../middleware/validate');
const requireDatabase = require('../middleware/requireDatabase');
const rules = require('../validators/jobValidators');
const controller = require('../controllers/jobController');

const router = express.Router();

// Every job route needs MongoDB.
router.use(requireDatabase);

// NOTE: "/stats" must be declared before "/:id", otherwise "stats" would be treated as an id.
router.get('/stats', controller.getJobStats);

router
  .route('/')
  .get(rules.listJobsRules, validate, controller.getJobs)
  .post(rules.createJobRules, validate, controller.createJob);

router
  .route('/:id')
  .get(rules.idParam, validate, controller.getJobById)
  .put(rules.updateJobRules, validate, controller.updateJob)
  .delete(rules.idParam, validate, controller.deleteJob);

router.patch('/:id/status', rules.updateStatusRules, validate, controller.updateJobStatus);

module.exports = router;
