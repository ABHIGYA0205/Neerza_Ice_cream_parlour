const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { createOrder, getOrders, getWaiting, updateOrder, deleteOrder } = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

// A flood guard only, as visitors can share an address. See routes/requests.js.
const createLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many orders right now. Please message us on WhatsApp.' },
});

router.post('/', createLimiter, createOrder);
router.get('/', protect, adminOnly, getOrders);
router.get('/waiting', protect, adminOnly, getWaiting);
router.patch('/:id', protect, adminOnly, updateOrder);
router.delete('/:id', protect, adminOnly, deleteOrder);

module.exports = router;
