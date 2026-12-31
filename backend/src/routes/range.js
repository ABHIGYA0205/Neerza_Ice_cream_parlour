const express = require('express');
const router = express.Router();
const { getHidden, updateHidden } = require('../controllers/rangeController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/hidden', getHidden);
router.patch('/hidden', protect, adminOnly, updateHidden);

module.exports = router;
