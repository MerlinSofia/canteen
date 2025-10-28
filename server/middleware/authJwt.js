const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

exports.verifyToken = async (req, res, next) => {
  try {
    let token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(403).json({ 
        success: false, 
        message: "No token provided!" 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verify user exists and is active in MySQL database
    const [users] = await pool.execute(
      'SELECT id, name, email, role, is_active FROM users WHERE id = ?',
      [decoded.userId]
    );

    if (users.length === 0 || !users[0].is_active) {
      return res.status(401).json({ 
        success: false, 
        message: "User not found or inactive!" 
      });
    }

    req.userId = decoded.userId;
    req.user = users[0];
    next();

  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(401).json({ 
      success: false, 
      message: "Invalid token!" 
    });
  }
};

exports.isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(403).json({ 
        success: false, 
        message: "User not authenticated!" 
      });
    }

    // Check if user has admin role
    if (req.user.role === 'admin') {
      next();
      return;
    }

    res.status(403).json({ 
      success: false, 
      message: "Require Admin Role!" 
    });
  } catch (err) {
    console.error('Admin check error:', err);
    res.status(500).json({ 
      success: false, 
      message: "Internal server error" 
    });
  }
};