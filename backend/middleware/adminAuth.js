// @desc    Middleware to protect admin routes using a simple token
const adminAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Unauthorized. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Decode the base64 token and validate email matches
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [email] = decoded.split(':');

    if (email !== process.env.ADMIN_EMAIL) {
      return res.status(401).json({ success: false, message: 'Unauthorized. Invalid token.' });
    }

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Malformed token.' });
  }
};

module.exports = { adminAuth };
