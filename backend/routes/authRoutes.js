const express = require('express');
const router = express.Router();
const { adminLogin, verifyToken } = require('../controllers/authController');
const { adminAuth } = require('../middleware/adminAuth');

router.post('/login', adminLogin);
router.get('/verify', adminAuth, verifyToken);

module.exports = router;
