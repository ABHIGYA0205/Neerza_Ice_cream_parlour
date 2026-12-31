const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { createRequest, getRequests, updateRequest, deleteRequest } = require('../controllers/requestController');
const { protect, adminOnly } = require('../middleware/auth');

// Visitors reach the API through the website's proxy and can share an address,
// so this is a flood guard. The per-phone limit lives in the controller.
const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests right now. Please message us on WhatsApp.' },
});

router.post('/', createLimiter, createRequest);
router.get('/', protect, adminOnly, getRequests);
router.patch('/:id', protect, adminOnly, updateRequest);
router.delete('/:id', protect, adminOnly, deleteRequest);

module.exports = router;
