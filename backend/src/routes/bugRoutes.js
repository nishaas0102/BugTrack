const express = require('express');
const router = express.Router();
const {
  getProjectBugs,
  getMyBugs,
  createBug,
  getBug,
  updateBug,
  deleteBug,
} = require('../controllers/bugController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Project-scoped bug routes
router.route('/projects/:projectId/bugs')
  .get(protect, getProjectBugs)
  .post(protect, authorize('admin', 'tester'), createBug);

// My assigned bugs
router.get('/my/assigned', protect, getMyBugs);

// Bug routes
router.route('/bugs/:id')
  .get(protect, getBug)
  .put(protect, updateBug)
  .delete(protect, authorize('admin'), deleteBug);

module.exports = router;
