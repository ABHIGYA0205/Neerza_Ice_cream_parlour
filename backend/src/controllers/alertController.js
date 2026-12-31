const AlertChat = require('../models/AlertChat');
const config = require('../config/env');
const { call, send } = require('../utils/telegram');

const MAX_CHATS = 5;

const list = async () => (await AlertChat.find().sort({ createdAt: 1 }).lean())
  .map(({ chatId, name }) => ({ chatId, name }));

const nameOf = (chat) => (chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ') || chat.username || 'Telegram user').slice(0, 100);

// @desc    Is Telegram set up, and who gets alerts (admin)
// @route   GET /api/alerts
exports.getAlerts = async (req, res) => {
  res.json({ ready: Boolean(config.telegramToken), chats: await list() });
};

// @desc    People who messaged the bot lately, to pick from (admin)
// @route   POST /api/alerts/find
exports.findChats = async (req, res) => {
  try {
    const [bot, updates] = await Promise.all([call('getMe'), call('getUpdates', { limit: 100 })]);
    const found = new Map();
    updates.forEach((update) => {
      const chat = (update.message || update.my_chat_member)?.chat;
      if (chat) found.set(String(chat.id), { chatId: String(chat.id), name: nameOf(chat) });
    });
    res.json({ bot: bot.username, found: [...found.values()] });
  } catch (error) {
    res.status(502).json({ message: error.message });
  }
};

// @desc    Send alerts to a chat (admin)
// @route   POST /api/alerts
exports.addChat = async (req, res) => {
  const chatId = String(req.body?.chatId || '');
  if (!/^-?\d{1,20}$/.test(chatId)) return res.status(400).json({ message: 'Pick a Telegram chat first' });
  if (!(await AlertChat.exists({ chatId })) && (await AlertChat.countDocuments()) >= MAX_CHATS) {
    return res.status(400).json({ message: `Up to ${MAX_CHATS} phones can get alerts` });
  }
  try {
    // Only save a chat we can really reach.
    await send(chatId, '✅ Connected! New orders and requests from your website will show up here.');
  } catch (error) {
    return res.status(502).json({ message: error.message });
  }
  await AlertChat.updateOne({ chatId }, { $set: { name: String(req.body?.name || '').slice(0, 100) } }, { upsert: true });
  res.json({ chats: await list() });
};

// @desc    Send a test alert to every connected chat (admin)
// @route   POST /api/alerts/test
exports.testAlerts = async (req, res) => {
  const chats = await list();
  if (!chats.length) return res.status(400).json({ message: 'Connect a phone first' });
  const results = await Promise.allSettled(chats.map((chat) => send(chat.chatId, '🔔 Test alert from your shop website. It works!', '/admin/orders')));
  const failed = results.find((entry) => entry.status === 'rejected');
  if (failed) return res.status(502).json({ message: failed.reason.message });
  res.json({ message: 'Sent' });
};

// @desc    Stop alerts to a chat (admin)
// @route   DELETE /api/alerts/:chatId
exports.removeChat = async (req, res) => {
  await AlertChat.deleteOne({ chatId: String(req.params.chatId) });
  res.json({ chats: await list() });
};
