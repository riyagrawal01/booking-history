// controllers/farmerController.js

const pool = require('../models/db');

// GET /api/farmers - list all farmers
const getAllFarmers = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, created_at FROM farmers ORDER BY name ASC'
    );
    return res.status(200).json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error fetching farmers:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/farmers/:id
const getFarmerById = async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id) || id <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid farmer ID' });
  }
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, created_at FROM farmers WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Farmer not found' });
    }
    return res.status(200).json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('Error fetching farmer:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { getAllFarmers, getFarmerById };
