const { onRequest } = require('firebase-functions/v2/https');
const { defineString } = require('firebase-functions/params');

// ─── Environment from Firebase Config ─────────────────────
const MONGO_URI = defineString('MONGO_URI');
const JWT_SECRET = defineString('JWT_SECRET');
const JWT_EXPIRES_IN = defineString('JWT_EXPIRES_IN', { default: '24h' });

// ─── Express App ──────────────────────────────────────────
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
const mongoose = require('mongoose');

const app = express();

// ─── MongoDB Connection (cached across invocations) ───────
let isConnected = false;

const connectDB = async () => {
  if (isConnected) return;
  try {
    await mongoose.connect(MONGO_URI.value(), {
      autoIndex: true,
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = true;
    console.log('✦ MongoDB connected');
  } catch (error) {
    console.error('✦ MongoDB connection failed:', error.message);
    isConnected = false;
  }
};

// ─── Middleware ───────────────────────────────────────────
app.use(helmet({ contentSecurityPolicy: false }));
app.use(mongoSanitize());
app.use(hpp());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// ─── Set env vars for downstream modules ──────────────────
app.use((req, res, next) => {
  process.env.JWT_SECRET = JWT_SECRET.value();
  process.env.JWT_EXPIRES_IN = JWT_EXPIRES_IN.value();
  next();
});

// ─── Ensure DB connected before API calls ─────────────────
app.use('/api', async (req, res, next) => {
  await connectDB();
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected.' });
  }
  next();
});

// ─── Health ───────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: mongoose.connection.readyState === 1 ? 'ok' : 'degraded',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes ───────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/attendance', require('./routes/attendance.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

// ─── 404 ──────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Error Handler ────────────────────────────────────────
app.use(require('./middleware/errorHandler'));

// ─── Export as Cloud Function ─────────────────────────────
exports.api = onRequest(
  {
    region: 'us-central1',
    timeoutSeconds: 60,
    memory: '512MiB',
    minInstances: 0,
    maxInstances: 10,
  },
  app
);
