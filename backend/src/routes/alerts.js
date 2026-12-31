const express = require('express');
const router = express.Router();
const { getAlerts, findChats, addChat, testAlerts, removeChat } = require('../controllers/alertController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/', getAlerts);
router.post('/', addChat);
router.post('/find', findChats);
router.post('/test', testAlerts);
router.delete('/:chatId', removeChat);

module.exports = router;
