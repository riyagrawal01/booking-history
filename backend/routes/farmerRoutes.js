// routes/farmerRoutes.js

const express = require('express');
const router  = express.Router();
const { getAllFarmers, getFarmerById } = require('../controllers/farmerController');

// GET /api/farmers
router.get('/', getAllFarmers);

// GET /api/farmers/:id
router.get('/:id', getFarmerById);

module.exports = router;
