const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const { signIn, updateWishlist, getOrders, deleteAccount } = require('../controllers/accountController');
const { customerOnly } = require('../middleware/customer');

// A flood guard only, as visitors can share an address. See routes/requests.js.
const signInLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-ins right now. Please try again in a few minutes.' },
});

router.post('/google', signInLimiter, signIn);
router.patch('/wishlist', customerOnly, updateWishlist);
router.get('/orders', customerOnly, getOrders);
router.delete('/', customerOnly, deleteAccount);

module.exports = router;
