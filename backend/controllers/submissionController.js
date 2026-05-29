const Submission = require('../models/Submission');

// @desc    Create a new submission
// @route   POST /api/submissions
// @access  Public
const createSubmission = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Basic presence check
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required.',
      });
    }

    const submission = await Submission.create({ name, email, message });

    res.status(201).json({
      success: true,
      message: 'Form Submitted Successfully',
      data: submission,
    });
  } catch (error) {
    // Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join('. ') });
    }
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Get all submissions
// @route   GET /api/submissions
// @access  Admin
const getSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Delete a submission
// @route   DELETE /api/submissions/:id
// @access  Admin
const deleteSubmission = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found.' });
    }

    await submission.deleteOne();

    res.status(200).json({ success: true, message: 'Submission deleted successfully.' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ success: false, message: 'Invalid submission ID.' });
    }
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

module.exports = { createSubmission, getSubmissions, deleteSubmission };
