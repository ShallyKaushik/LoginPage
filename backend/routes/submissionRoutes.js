const express = require('express');
const router = express.Router();
const {
  createSubmission,
  getSubmissions,
  deleteSubmission,
} = require('../controllers/submissionController');
const { adminAuth } = require('../middleware/adminAuth');

router.post('/', createSubmission);
router.get('/', adminAuth, getSubmissions);
router.delete('/:id', adminAuth, deleteSubmission);

module.exports = router;
