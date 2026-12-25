const Bug = require('../models/Bug');
const Project = require('../models/Project');
const Comment = require('../models/Comment');

// @desc    Get bugs for a project (with search & filters)
// @route   GET /api/projects/:projectId/bugs
// @access  Private
const getProjectBugs = async (req, res) => {
  try {
    const { search, status, priority, assignedTo } = req.query;
    const filter = { project: req.params.projectId };

    if (search) {
      filter.title = { $regex: search, $options: 'i' };
    }
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = priority;
    }
    if (assignedTo) {
      filter.assignedTo = assignedTo;
    }

    const bugs = await Bug.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort({ createdAt: -1 });

    res.json(bugs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get bugs assigned to current user
// @route   GET /api/bugs/my/assigned
// @access  Private
const getMyBugs = async (req, res) => {
  try {
    const bugs = await Bug.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(bugs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a bug
// @route   POST /api/projects/:projectId/bugs
// @access  Private (Tester, Admin)
const createBug = async (req, res) => {
  try {
    const { title, description, priority, assignedTo } = req.body;

    if (!title || !description || !priority) {
      return res.status(400).json({ message: 'Title, description and priority are required' });
    }

    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const bug = await Bug.create({
      title,
      description,
      priority,
      status: 'Open',
      project: req.params.projectId,
      createdBy: req.user._id,
      assignedTo: assignedTo || null,
    });

    const populatedBug = await Bug.findById(bug._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('project', 'name');

    res.status(201).json(populatedBug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single bug
// @route   GET /api/bugs/:id
// @access  Private
const getBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('project', 'name description');

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found.' });
    }

    res.json(bug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update bug (status, priority, assignment)
// @route   PUT /api/bugs/:id
// @access  Private
const updateBug = async (req, res) => {
  try {
    const { title, description, priority, status, assignedTo } = req.body;
    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({ message: 'Bug not found.' });
    }

    const userRole = req.user.role;
    const currentStatus = bug.status;

    // Status transition rules
    if (status && status !== currentStatus) {
      const allowedTransitions = {
        admin: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
        developer: ['Open', 'In Progress', 'Resolved', 'Reopened'],
        tester: ['Open', 'In Progress', 'Resolved', 'Closed', 'Reopened'],
      };

      if (!allowedTransitions[userRole].includes(status)) {
        return res.status(403).json({ message: 'You do not have permission to set this status.' });
      }

      // Additional lifecycle rules
      if (status === 'Closed' && currentStatus !== 'Resolved' && userRole !== 'admin') {
        return res.status(400).json({ message: 'Only resolved bugs can be closed.' });
      }
      if (status === 'Reopened' && currentStatus !== 'Resolved') {
        return res.status(400).json({ message: 'Only resolved bugs can be reopened.' });
      }
    }

    // Only admin can assign bugs
    if (assignedTo !== undefined && userRole !== 'admin') {
      return res.status(403).json({ message: 'Only admin can assign bugs.' });
    }

    bug.title = title || bug.title;
    bug.description = description || bug.description;
    bug.priority = priority || bug.priority;
    if (status) bug.status = status;
    if (assignedTo !== undefined) bug.assignedTo = assignedTo || null;

    await bug.save();

    const updatedBug = await Bug.findById(bug._id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .populate('project', 'name');

    res.json(updatedBug);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete bug
// @route   DELETE /api/bugs/:id
// @access  Private (Admin only)
const deleteBug = async (req, res) => {
  try {
    const bug = await Bug.findById(req.params.id);
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found.' });
    }

    await Comment.deleteMany({ bug: req.params.id });
    await bug.deleteOne();

    res.json({ message: 'Bug deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getProjectBugs, getMyBugs, createBug, getBug, updateBug, deleteBug };
