const Project = require('../models/Project');
const Bug = require('../models/Bug');

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    let projectFilter = {};
    if (req.user.role !== 'admin') {
      projectFilter = {
        $or: [{ createdBy: req.user._id }, { members: req.user._id }],
      };
    }
    const projects = await Project.find(projectFilter);
    const projectIds = projects.map((p) => p._id);

    const totalProjects = projects.length;
    const totalBugs = await Bug.countDocuments({ project: { $in: projectIds } });
    const openBugs = await Bug.countDocuments({ project: { $in: projectIds }, status: { $in: ['Open', 'Reopened'] } });
    const inProgressBugs = await Bug.countDocuments({ project: { $in: projectIds }, status: 'In Progress' });
    const resolvedBugs = await Bug.countDocuments({ project: { $in: projectIds }, status: 'Resolved' });
    const closedBugs = await Bug.countDocuments({ project: { $in: projectIds }, status: 'Closed' });
    const criticalBugs = await Bug.countDocuments({ project: { $in: projectIds }, priority: 'Critical' });
    const myAssignedBugs = await Bug.countDocuments({ assignedTo: req.user._id });

    // Status distribution for chart
    const statusDistribution = [
      { name: 'Open', value: await Bug.countDocuments({ project: { $in: projectIds }, status: 'Open' }) },
      { name: 'In Progress', value: inProgressBugs },
      { name: 'Resolved', value: resolvedBugs },
      { name: 'Closed', value: closedBugs },
      { name: 'Reopened', value: await Bug.countDocuments({ project: { $in: projectIds }, status: 'Reopened' }) },
    ];

    // Priority distribution
    const priorityDistribution = [
      { name: 'Critical', value: await Bug.countDocuments({ project: { $in: projectIds }, priority: 'Critical' }) },
      { name: 'High', value: await Bug.countDocuments({ project: { $in: projectIds }, priority: 'High' }) },
      { name: 'Medium', value: await Bug.countDocuments({ project: { $in: projectIds }, priority: 'Medium' }) },
      { name: 'Low', value: await Bug.countDocuments({ project: { $in: projectIds }, priority: 'Low' }) },
    ];

    // Recent bugs
    const recentBugs = await Bug.find({ project: { $in: projectIds } })
      .populate('project', 'name')
      .populate('createdBy', 'name')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalProjects,
      totalBugs,
      openBugs,
      inProgressBugs,
      resolvedBugs,
      closedBugs,
      criticalBugs,
      myAssignedBugs,
      statusDistribution,
      priorityDistribution,
      recentBugs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
