const express = require('express');
const { getResources } = require('../controllers/resourceController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/resources?topic=...
router.get('/', protect, getResources);

module.exports = router;
