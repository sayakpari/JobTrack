/**
 * Integration tests for the /api/jobs endpoints, run against an in-memory MongoDB.
 * Each test starts with an empty database.
 */
const { describe, it, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const Job = require('../src/models/Job');
const { connectTestDb, clearTestDb, closeTestDb } = require('./helpers/testDb');

before(connectTestDb);
afterEach(clearTestDb);
after(closeTestDb);

const validJob = {
  company: 'Acme Corp',
  position: 'Frontend Developer',
  location: 'Bengaluru',
  salary: '₹12 LPA',
  jobType: 'Full-time',
  status: 'Applied',
  appliedDate: '2026-11-20',
  jobLink: 'https://acme.example/careers/123',
  notes: 'Referred by a friend',
};

const createJob = (overrides = {}) => Job.create({ ...validJob, ...overrides });
const NON_EXISTENT_ID = '507f1f77bcf86cd799439011';

/** Asserts that `actual` contains every key/value in `expected` (like Jest's toMatchObject). */
function assertIncludes(actual, expected) {
  for (const [key, value] of Object.entries(expected)) {
    assert.deepEqual(actual[key], value, `Expected "${key}" to be ${JSON.stringify(value)}`);
  }
}

const companies = (res) => res.body.data.map((job) => job.company);
const errorFields = (res) => res.body.errors.map((error) => error.field).sort();

describe('POST /api/jobs', () => {
  it('creates a job application and returns 201', async () => {
    const res = await request(app).post('/api/jobs').send(validJob);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assertIncludes(res.body.data, {
      company: 'Acme Corp',
      position: 'Frontend Developer',
      salary: '₹12 LPA',
    });
    assert.ok(res.body.data.id, 'response should include "id"');
    assert.equal(res.body.data._id, undefined);
    assert.equal(await Job.countDocuments(), 1);
  });

  it('applies defaults for optional fields', async () => {
    const res = await request(app).post('/api/jobs').send({ company: 'Globex', position: 'QA Engineer' });

    assert.equal(res.status, 201);
    assertIncludes(res.body.data, { status: 'Applied', jobType: 'Full-time', location: '', jobLink: '' });
    assert.ok(res.body.data.appliedDate);
  });

  it('rejects missing required fields with 400 and field errors', async () => {
    const res = await request(app).post('/api/jobs').send({ company: '   ' });

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Validation failed');
    assert.deepEqual(errorFields(res), ['company', 'position']);
  });

  it('rejects invalid status, job type, date and URL', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .send({
        ...validJob,
        status: 'Ghosted',
        jobType: 'Gig',
        appliedDate: 'yesterday',
        jobLink: 'javascript:alert(1)',
      });

    assert.equal(res.status, 400);
    assert.deepEqual(errorFields(res), ['appliedDate', 'jobLink', 'jobType', 'status']);
  });

  it('rejects text that is too long', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .send({ ...validJob, company: 'x'.repeat(101) });
    assert.equal(res.status, 400);
    assert.deepEqual(errorFields(res), ['company']);
  });

  it('ignores fields that are not part of the schema (mass-assignment protection)', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .send({ ...validJob, isAdmin: true, createdAt: '2000-01-01' });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.isAdmin, undefined);
    assert.notEqual(new Date(res.body.data.createdAt).getFullYear(), 2000);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/jobs')
      .set('Content-Type', 'application/json')
      .send('{"company": ');

    assert.equal(res.status, 400);
    assert.equal(res.body.message, 'Request body contains invalid JSON');
  });
});

describe('GET /api/jobs', () => {
  beforeEach(async () => {
    await createJob({
      company: 'Acme Corp',
      position: 'Frontend Developer',
      status: 'Applied',
      appliedDate: '2026-10-01',
    });
    await createJob({
      company: 'Globex',
      position: 'Backend Engineer',
      status: 'Interview',
      appliedDate: '2026-11-15',
    });
    await createJob({
      company: 'Initech',
      position: 'Data Analyst',
      status: 'Rejected',
      appliedDate: '2026-09-10',
    });
  });

  it('lists all applications, newest first by default', async () => {
    const res = await request(app).get('/api/jobs');

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
    assert.deepEqual(companies(res), ['Globex', 'Acme Corp', 'Initech']);
  });

  it('sorts oldest first', async () => {
    const res = await request(app).get('/api/jobs?sort=oldest');
    assert.deepEqual(companies(res), ['Initech', 'Acme Corp', 'Globex']);
  });

  it('searches by company name (case-insensitive)', async () => {
    const res = await request(app).get('/api/jobs?search=acme');
    assert.deepEqual(companies(res), ['Acme Corp']);
  });

  it('searches by job title', async () => {
    const res = await request(app).get('/api/jobs?search=engineer');
    assert.deepEqual(companies(res), ['Globex']);
  });

  it('treats regex characters in search literally', async () => {
    const res = await request(app).get('/api/jobs?search=.*');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 0);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/jobs?status=Interview');
    assert.deepEqual(companies(res), ['Globex']);
  });

  it('combines search and status filter', async () => {
    const res = await request(app).get('/api/jobs?search=a&status=Rejected');
    assert.deepEqual(companies(res), ['Initech']);
  });

  it('rejects invalid status and sort values', async () => {
    const res = await request(app).get('/api/jobs?status=Unknown&sort=random');
    assert.equal(res.status, 400);
    assert.deepEqual(errorFields(res), ['sort', 'status']);
  });

  it('does not let query-string operators reach MongoDB (NoSQL injection)', async () => {
    // If "$ne" were interpreted as an operator, the "Applied" job would be missing.
    // Express 5's simple query parser keeps "status[$ne]" as a plain, unknown key instead.
    const res = await request(app).get('/api/jobs?status[$ne]=Applied');
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 3);
  });
});

describe('GET /api/jobs/:id', () => {
  it('returns one application', async () => {
    const job = await createJob();
    const res = await request(app).get(`/api/jobs/${job.id}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.company, 'Acme Corp');
  });

  it('returns 404 for an id that does not exist', async () => {
    const res = await request(app).get(`/api/jobs/${NON_EXISTENT_ID}`);
    assert.equal(res.status, 404);
    assert.equal(res.body.message, 'Job application not found');
  });

  it('returns 400 for a malformed id', async () => {
    const res = await request(app).get('/api/jobs/not-an-id');
    assert.equal(res.status, 400);
  });
});

describe('PUT /api/jobs/:id', () => {
  it('updates application details and keeps createdAt', async () => {
    const job = await createJob();
    const res = await request(app)
      .put(`/api/jobs/${job.id}`)
      .send({ ...validJob, position: 'Senior Frontend Developer', status: 'Interview', jobLink: '' });

    assert.equal(res.status, 200);
    assertIncludes(res.body.data, {
      position: 'Senior Frontend Developer',
      status: 'Interview',
      jobLink: '',
    });
    assert.equal(res.body.data.createdAt, job.createdAt.toISOString());
  });

  it('validates the body', async () => {
    const job = await createJob();
    const res = await request(app).put(`/api/jobs/${job.id}`).send({ company: '' });
    assert.equal(res.status, 400);
  });

  it('returns 404 for a missing application', async () => {
    const res = await request(app).put(`/api/jobs/${NON_EXISTENT_ID}`).send(validJob);
    assert.equal(res.status, 404);
  });
});

describe('PATCH /api/jobs/:id/status', () => {
  it('updates only the status', async () => {
    const job = await createJob();
    const res = await request(app).patch(`/api/jobs/${job.id}/status`).send({ status: 'Selected' });

    assert.equal(res.status, 200);
    assertIncludes(res.body.data, { status: 'Selected', company: 'Acme Corp' });
  });

  it('rejects an invalid or missing status', async () => {
    const job = await createJob();
    const invalid = await request(app).patch(`/api/jobs/${job.id}/status`).send({ status: 'Maybe' });
    const missing = await request(app).patch(`/api/jobs/${job.id}/status`).send({});

    assert.equal(invalid.status, 400);
    assert.equal(missing.status, 400);
  });
});

describe('DELETE /api/jobs/:id', () => {
  it('deletes an application and returns 204', async () => {
    const job = await createJob();
    const res = await request(app).delete(`/api/jobs/${job.id}`);

    assert.equal(res.status, 204);
    assert.equal(await Job.countDocuments(), 0);
  });

  it('returns 404 when the application does not exist', async () => {
    const res = await request(app).delete(`/api/jobs/${NON_EXISTENT_ID}`);
    assert.equal(res.status, 404);
  });
});

describe('GET /api/jobs/stats', () => {
  it('returns zero counts for every status when empty', async () => {
    const res = await request(app).get('/api/jobs/stats');

    assert.equal(res.status, 200);
    assert.equal(res.body.data.total, 0);
    assert.deepEqual(res.body.data.byStatus, { Applied: 0, Interview: 0, Rejected: 0, Selected: 0 });
    assert.equal(res.body.data.monthly.length, 6);
  });

  it('counts applications per status and per month', async () => {
    const today = new Date();
    await createJob({ status: 'Applied', appliedDate: today });
    await createJob({ status: 'Applied', appliedDate: today });
    await createJob({ status: 'Interview', appliedDate: today });
    await createJob({ status: 'Selected', appliedDate: '2015-01-01' }); // outside the 6-month window

    const res = await request(app).get('/api/jobs/stats');
    const { total, byStatus, monthly } = res.body.data;

    assert.equal(total, 4);
    assert.deepEqual(byStatus, { Applied: 2, Interview: 1, Rejected: 0, Selected: 1 });
    assert.equal(monthly.at(-1).count, 3);
    assert.equal(
      monthly.reduce((sum, m) => sum + m.count, 0),
      3
    );
  });
});
