// Loaded before every test file (see the "test" script in package.json).
// Quiet logs, disable rate limiting, and never touch a real database.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
