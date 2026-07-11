/**
 * Subject Routes
 * 
 * GET /api/subjects     - List all subjects
 * GET /api/subjects/:id - Retrieve subject details + topics
 */

const express = require('express');
const { getSubjects, getSubjectById, getQuestionBank } = require('../controllers/subjectController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, getSubjects);
router.get('/:id', protect, getSubjectById);
router.get('/:id/question-bank', protect, getQuestionBank);

module.exports = router;
