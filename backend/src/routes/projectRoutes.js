const express = require('express');
const router = express.Router();
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getAllUsers,
} = require('../controllers/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getProjects)
  .post(protect, authorize('admin'), createProject);

router.get('/users/list', protect, authorize('admin'), getAllUsers);

router.route('/:id')
  .get(protect, getProject)
  .put(protect, authorize('admin'), updateProject)
  .delete(protect, authorize('admin'), deleteProject);

router.route('/:id/members')
  .post(protect, authorize('admin'), addMember);

router.route('/:id/members/:userId')
  .delete(protect, authorize('admin'), removeMember);

module.exports = router;
