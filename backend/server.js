// server.js - Entry point for the Booking History Viewer backend

require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const logger  = require('./middleware/logger');

const bookingRoutes = require('./routes/bookingRoutes');
const farmerRoutes  = require('./routes/farmerRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: '*' }));           // Allow frontend origin
app.use(express.json());
app.use(logger);

// ── Routes ────────────────────────────────────────────────────
app.use('/api/bookings', bookingRoutes);
app.use('/api/farmers',  farmerRoutes);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

// ── 404 handler ───────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Global error handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Available endpoints:`);
  console.log(`   GET /api/health`);
  console.log(`   GET /api/farmers`);
  console.log(`   GET /api/bookings?farmer_id=1&status=active&sort=latest`);
  console.log(`   GET /api/bookings/stats/:farmerId`);
  console.log(`   GET /api/bookings/:bookingId`);
});
