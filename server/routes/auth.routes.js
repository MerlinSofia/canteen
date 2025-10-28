const express = require('express');
const { check, validationResult } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// Validation middleware
const validateLogin = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists().not().isEmpty(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

const validateAdminLogin = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists().not().isEmpty(),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array()
      });
    }
    next();
  }
];

// Routes
router.post('/login', validateLogin, authController.login);
router.post('/admin/login', validateAdminLogin, authController.adminLogin);
router.get('/verify', authController.verifyToken);
router.get('/admin/verify', authController.verifyAdminToken);

module.exports = router;