const express = require('express');
const router = express.Router();
const { login, getMe } = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

// Slow down password guessing. Successful logins do not count.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait 15 minutes and try again.' },
});

router.post('/login', loginLimiter, login);
router.get('/me', protect, adminOnly, getMe);

module.exports = router;
