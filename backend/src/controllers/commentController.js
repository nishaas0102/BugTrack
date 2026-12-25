const Comment = require('../models/Comment');
const Bug = require('../models/Bug');

// @desc    Get comments for a bug
// @route   GET /api/bugs/:bugId/comments
// @access  Private
const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ bug: req.params.bugId })
      .populate('user', 'name email role')
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to a bug
// @route   POST /api/bugs/:bugId/comments
// @access  Private
const addComment = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Message is required' });
    }

    const bug = await Bug.findById(req.params.bugId);
    if (!bug) {
      return res.status(404).json({ message: 'Bug not found.' });
    }

    const comment = await Comment.create({
      bug: req.params.bugId,
      user: req.user._id,
      message: message.trim(),
    });

    const populatedComment = await Comment.findById(comment._id).populate('user', 'name email role');
    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getComments, addComment };
