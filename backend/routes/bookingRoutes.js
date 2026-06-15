// routes/bookingRoutes.js

const express = require('express');
const router  = express.Router();
const {
  getBookings,
  getBookingById,
  getBookingStats,
} = require('../controllers/bookingController');

// GET /api/bookings?farmer_id=1&status=active&sort=latest&page=1&limit=10
router.get('/', getBookings);

// GET /api/bookings/stats/:farmerId
router.get('/stats/:farmerId', getBookingStats);

// GET /api/bookings/:bookingId  (e.g. BK-2024001)
router.get('/:bookingId', getBookingById);

module.exports = router;
