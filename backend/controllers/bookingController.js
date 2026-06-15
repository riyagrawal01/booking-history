// controllers/bookingController.js

const pool = require('../models/db');

// ─────────────────────────────────────────────────────────────
// GET /api/bookings
// Query params:
//   farmer_id  (required) - filter by farmer
//   status     (optional) - 'active' | 'completed' | 'cancelled' | 'all'
//   sort       (optional) - 'latest' (default) | 'oldest'
//   page       (optional) - page number (default 1)
//   limit      (optional) - results per page (default 10)
// ─────────────────────────────────────────────────────────────
const getBookings = async (req, res) => {
  const { farmer_id, status, sort = 'latest', page = 1, limit = 10 } = req.query;

  // Validate farmer_id
  if (!farmer_id) {
    return res.status(400).json({
      success: false,
      message: 'farmer_id is required',
    });
  }

  const farmerId = parseInt(farmer_id);
  if (isNaN(farmerId) || farmerId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'farmer_id must be a positive integer',
    });
  }

  // Validate status
  const validStatuses = ['active', 'completed', 'cancelled'];
  if (status && status !== 'all' && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `status must be one of: all, ${validStatuses.join(', ')}`,
    });
  }

  // Validate sort
  if (!['latest', 'oldest'].includes(sort)) {
    return res.status(400).json({
      success: false,
      message: 'sort must be "latest" or "oldest"',
    });
  }

  // Pagination
  const pageNum  = Math.max(1, parseInt(page)  || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit) || 10));
  const offset   = (pageNum - 1) * limitNum;

  try {
    // Build WHERE clause dynamically
    const conditions = ['b.farmer_id = $1'];
    const params     = [farmerId];

    if (status && status !== 'all') {
      params.push(status);
      conditions.push(`b.status = $${params.length}`);
    }

    const whereClause = conditions.join(' AND ');
    const orderDir    = sort === 'latest' ? 'DESC' : 'ASC';

    // Main query with JOIN to cold_storages
    const dataQuery = `
      SELECT
        b.id,
        b.booking_id,
        b.slot_number,
        b.booking_date,
        b.start_date,
        b.end_date,
        b.status,
        b.total_amount,
        b.notes,
        b.created_at,
        cs.id   AS cold_storage_id,
        cs.name AS cold_storage_name,
        cs.location AS cold_storage_location
      FROM bookings b
      JOIN cold_storages cs ON b.cold_storage_id = cs.id
      WHERE ${whereClause}
      ORDER BY b.created_at ${orderDir}
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `;

    // Count query for pagination metadata
    const countQuery = `
      SELECT COUNT(*) AS total
      FROM bookings b
      WHERE ${whereClause}
    `;

    const [dataResult, countResult] = await Promise.all([
      pool.query(dataQuery, [...params, limitNum, offset]),
      pool.query(countQuery, params),
    ]);

    const total      = parseInt(countResult.rows[0].total);
    const totalPages = Math.ceil(total / limitNum);

    return res.status(200).json({
      success: true,
      data: {
        bookings: dataResult.rows,
        pagination: {
          total,
          page:        pageNum,
          limit:       limitNum,
          total_pages: totalPages,
          has_next:    pageNum < totalPages,
          has_prev:    pageNum > 1,
        },
        filters: {
          farmer_id: farmerId,
          status:    status || 'all',
          sort,
        },
      },
    });
  } catch (err) {
    console.error('Error fetching bookings:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error while fetching bookings',
    });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/bookings/:bookingId
// Get single booking details
// ─────────────────────────────────────────────────────────────
const getBookingById = async (req, res) => {
  const { bookingId } = req.params;

  if (!bookingId) {
    return res.status(400).json({ success: false, message: 'Booking ID is required' });
  }

  try {
    const result = await pool.query(
      `SELECT
        b.*,
        cs.name     AS cold_storage_name,
        cs.location AS cold_storage_location,
        cs.price_per_slot,
        f.name      AS farmer_name,
        f.email     AS farmer_email
       FROM bookings b
       JOIN cold_storages cs ON b.cold_storage_id = cs.id
       JOIN farmers f        ON b.farmer_id = f.id
       WHERE b.booking_id = $1`,
      [bookingId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    return res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error fetching booking:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/bookings/stats/:farmerId
// Summary stats for a farmer
// ─────────────────────────────────────────────────────────────
const getBookingStats = async (req, res) => {
  const farmerId = parseInt(req.params.farmerId);

  if (isNaN(farmerId) || farmerId <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid farmer ID' });
  }

  try {
    const result = await pool.query(
      `SELECT
        COUNT(*)                                        AS total,
        COUNT(*) FILTER (WHERE status = 'active')      AS active,
        COUNT(*) FILTER (WHERE status = 'completed')   AS completed,
        COUNT(*) FILTER (WHERE status = 'cancelled')   AS cancelled,
        COALESCE(SUM(total_amount), 0)                 AS total_spent
       FROM bookings
       WHERE farmer_id = $1`,
      [farmerId]
    );

    return res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error fetching stats:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { getBookings, getBookingById, getBookingStats };
