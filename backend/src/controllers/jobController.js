/**
 * Job controllers – the business logic behind each /api/jobs endpoint.
 *
 * Each function receives the (already validated) request, talks to MongoDB
 * through the Job model, and sends back a JSON response with the right
 * HTTP status code.
 */
const Job = require('../models/Job');
const ApiError = require('../utils/ApiError');
const escapeRegex = require('../utils/escapeRegex');
const { JOB_STATUSES, SORT_OPTIONS } = require('../constants/job');

const NOT_FOUND_MESSAGE = 'Job application not found';

/** Throws a 404 if a query returned nothing. */
function ensureFound(job) {
  if (!job) throw new ApiError(404, NOT_FOUND_MESSAGE);
  return job;
}

/**
 * GET /api/jobs?search=&status=&sort=newest|oldest
 * Lists applications. "search" matches company name OR job title (case-insensitive).
 */
async function getJobs(req, res) {
  const { search, status, sort = 'newest' } = req.validatedQuery;
  const filter = {};

  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { position: pattern }];
  }

  const jobs = await Job.find(filter).sort(SORT_OPTIONS[sort] || SORT_OPTIONS.newest);
  res.status(200).json({ success: true, count: jobs.length, data: jobs });
}

/**
 * GET /api/jobs/stats
 * Dashboard numbers: totals per status and applications per month (last 6 months).
 */
async function getJobStats(_req, res) {
  // Start of the month, 5 months ago → covers the current month + 5 previous ones
  const now = new Date();
  const since = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1));

  // An aggregation pipeline is MongoDB's version of SQL "GROUP BY".
  const [statusGroups, monthlyGroups, total] = await Promise.all([
    Job.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Job.aggregate([
      { $match: { appliedDate: { $gte: since } } },
      {
        $group: {
          _id: { year: { $year: '$appliedDate' }, month: { $month: '$appliedDate' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Job.countDocuments(),
  ]);

  // Make sure every status appears, even if its count is 0.
  const byStatus = Object.fromEntries(JOB_STATUSES.map((status) => [status, 0]));
  statusGroups.forEach(({ _id, count }) => {
    if (_id in byStatus) byStatus[_id] = count;
  });

  // Build a continuous list of the last 6 months (filling empty months with 0).
  const monthly = [];
  for (let i = 0; i < 6; i += 1) {
    const date = new Date(Date.UTC(since.getUTCFullYear(), since.getUTCMonth() + i, 1));
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;
    const match = monthlyGroups.find((g) => g._id.year === year && g._id.month === month);
    monthly.push({ month: `${year}-${String(month).padStart(2, '0')}`, count: match ? match.count : 0 });
  }

  res.status(200).json({ success: true, data: { total, byStatus, monthly } });
}

/** GET /api/jobs/:id */
async function getJobById(req, res) {
  const job = ensureFound(await Job.findById(req.params.id));
  res.status(200).json({ success: true, data: job });
}

/** POST /api/jobs – create a new application. */
async function createJob(req, res) {
  const job = await Job.create(req.validatedBody);
  res.status(201).json({ success: true, data: job });
}

/** PUT /api/jobs/:id – update the editable fields of an application. */
async function updateJob(req, res) {
  const job = ensureFound(
    await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.validatedBody },
      { returnDocument: 'after', runValidators: true } // return the UPDATED document
    )
  );
  res.status(200).json({ success: true, data: job });
}

/** PATCH /api/jobs/:id/status – change only the status. */
async function updateJobStatus(req, res) {
  const job = ensureFound(
    await Job.findByIdAndUpdate(
      req.params.id,
      { status: req.validatedBody.status },
      { returnDocument: 'after', runValidators: true }
    )
  );
  res.status(200).json({ success: true, data: job });
}

/** DELETE /api/jobs/:id */
async function deleteJob(req, res) {
  ensureFound(await Job.findByIdAndDelete(req.params.id));
  // 204 No Content: success, nothing to send back
  res.status(204).end();
}

module.exports = {
  getJobs,
  getJobStats,
  getJobById,
  createJob,
  updateJob,
  updateJobStatus,
  deleteJob,
};
