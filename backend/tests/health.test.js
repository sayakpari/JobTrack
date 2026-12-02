/**
 * Tests that do NOT need a database: health check, 404s, security headers
 * and the "database not connected" safety net.
 *
 * Uses Node's built-in test runner (node:test) – no extra framework needed.
 */
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');

describe('API without a database connection', () => {
  it('GET /api/health reports the server is up and the DB is disconnected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { success: true, status: 'ok', database: 'disconnected' });
  });

  it('returns 503 with a helpful message for job routes when MongoDB is not connected', async () => {
    const res = await request(app).get('/api/jobs');
    assert.equal(res.status, 503);
    assert.equal(res.body.success, false);
    assert.match(res.body.message, /MONGODB_URI/);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.deepEqual(res.body, { success: false, message: 'Route not found: GET /api/does-not-exist' });
  });

  it('sets security headers via helmet', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  it('allows CORS requests from the configured frontend origin only', async () => {
    const allowed = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5173');

    const blocked = await request(app).get('/api/health').set('Origin', 'http://evil.example');
    assert.equal(blocked.headers['access-control-allow-origin'], undefined);
  });
});
