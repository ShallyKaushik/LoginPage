// @desc    Admin login
// @route   POST /api/auth/login
// @access  Public
const adminLogin = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (email !== adminEmail || password !== adminPassword) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // Simple token: base64 encode of email:timestamp (not production JWT, but sufficient for this scope)
    const token = Buffer.from(`${adminEmail}:${Date.now()}`).toString('base64');

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error. Please try again later.' });
  }
};

// @desc    Verify admin token
// @route   GET /api/auth/verify
// @access  Admin
const verifyToken = (req, res) => {
  res.status(200).json({ success: true, message: 'Token is valid.' });
};

module.exports = { adminLogin, verifyToken };
