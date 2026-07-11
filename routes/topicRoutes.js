/**
 * Topic Routes
 * 
 * GET /api/topics/:id - Retrieve topic resources and information
 */

const express = require('express');
const { getTopicById } = require('../controllers/topicController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/:id', protect, getTopicById);

module.exports = router;
