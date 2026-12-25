const Project = require('../models/Project');
const Bug = require('../models/Bug');
const User = require('../models/User');

// @desc    Get all projects (user's projects or all for admin)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.find()
        .populate('createdBy', 'name email role')
        .populate('members', 'name email role')
        .sort({ createdAt: -1 });
    } else {
      // Show projects where user is a member or creator
      projects = await Project.find({
        $or: [{ createdBy: req.user._id }, { members: req.user._id }],
      })
        .populate('createdBy', 'name email role')
        .populate('members', 'name email role')
        .sort({ createdAt: -1 });
    }

    // Add bug counts to each project
    const projectsWithCounts = await Promise.all(
      projects.map(async (project) => {
        const totalBugs = await Bug.countDocuments({ project: project._id });
        const openBugs = await Bug.countDocuments({ project: project._id, status: { $in: ['Open', 'Reopened'] } });
        const resolvedBugs = await Bug.countDocuments({ project: project._id, status: 'Resolved' });
        const closedBugs = await Bug.countDocuments({ project: project._id, status: 'Closed' });
        return {
          ...project.toObject(),
          bugStats: { total: totalBugs, open: openBugs, resolved: resolvedBugs, closed: closedBugs },
        };
      })
    );

    res.json(projectsWithCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Admin only)
const createProject = async (req, res) => {
  try {
    const { name, description, githubUrl, members } = req.body;

    if (!name || !description) {
      return res.status(400).json({ message: 'Project name and description are required' });
    }

    const project = await Project.create({
      name,
      description,
      githubUrl: githubUrl || '',
      createdBy: req.user._id,
      members: members && members.length > 0 ? members : [req.user._id],
    });

    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.status(201).json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    // Check access: admin, creator, or member
    const isMember = project.members.some((m) => m._id.toString() === req.user._id.toString());
    if (req.user.role !== 'admin' && project.createdBy._id.toString() !== req.user._id.toString() && !isMember) {
      return res.status(403).json({ message: 'You do not have permission to view this project.' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin only)
const updateProject = async (req, res) => {
  try {
    const { name, description, githubUrl } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    project.name = name || project.name;
    project.description = description || project.description;
    project.githubUrl = githubUrl !== undefined ? githubUrl : project.githubUrl;

    const updatedProject = await project.save();
    const populatedProject = await Project.findById(updatedProject._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    // Delete all bugs and comments in this project
    const bugs = await Bug.find({ project: req.params.id });
    const bugIds = bugs.map((b) => b._id);
    await require('../models/Comment').deleteMany({ bug: { $in: bugIds } });
    await Bug.deleteMany({ project: req.params.id });
    await project.deleteOne();

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Admin only)
const addMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Check if already a member
    if (project.members.includes(userId)) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    project.members.push(userId);
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Admin only)
const removeMember = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found.' });
    }

    project.members = project.members.filter(
      (m) => m.toString() !== req.params.userId
    );
    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'name email role')
      .populate('members', 'name email role');

    res.json(populatedProject);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users (for member selection)
// @route   GET /api/projects/users/list
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('name email role').sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getAllUsers,
};
