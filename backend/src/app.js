/**
 * Builds and configures the Express application.
 *
 * The app is created here but NOT started (no app.listen). That lets the tests
 * import the app directly, and server.js is responsible for starting it.
 */
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config/env');
const { isDBConnected } = require('./config/db');
const jobRoutes = require('./routes/jobRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// --- Security middleware ----------------------------------------------------
app.use(helmet()); // sets safe HTTP headers
app.use(
  cors({
    origin: config.clientOrigins, // only our frontend may call the API from a browser
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  })
);
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 500, // max requests per IP per window
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => config.isTest,
    message: { success: false, message: 'Too many requests, please try again later.' },
  })
);

// --- Body parsing & logging ---------------------------------------------------
app.use(express.json({ limit: '10kb' })); // parse JSON bodies, reject huge payloads
if (!config.isTest) app.use(morgan(config.isProduction ? 'combined' : 'dev'));

// --- Routes -----------------------------------------------------------------------
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    database: isDBConnected() ? 'connected' : 'disconnected',
  });
});

app.use('/api/jobs', jobRoutes);

// --- Errors (must be registered last) ---------------------------------------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
