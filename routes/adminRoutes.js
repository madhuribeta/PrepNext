const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  createSubject, updateSubject,
  createTopic, updateTopic,
  getResources, createResource, updateResource, deleteResource,
  getAdminStats
} = require('../controllers/adminController');

const router = express.Router();

// Apply middleware to all admin routes
router.use(protect);
router.use(adminOnly);

// Dashboard stats
router.get('/stats', getAdminStats);

// Subjects
router.post('/subjects', createSubject);
router.put('/subjects/:id', updateSubject);

// Topics
router.post('/topics', createTopic);
router.put('/topics/:id', updateTopic);

// Resources
router.get('/resources', getResources);
router.post('/resources', upload.single('file'), createResource);
router.put('/resources/:id', upload.single('file'), updateResource);
router.delete('/resources/:id', deleteResource);

module.exports = router;
