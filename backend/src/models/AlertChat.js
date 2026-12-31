const mongoose = require('mongoose');

// A Telegram chat that gets a message for each new order and request.
const alertChatSchema = new mongoose.Schema({
  chatId: { type: String, required: true, unique: true, match: /^-?\d{1,20}$/ },
  name: { type: String, default: '', maxlength: 100 },
}, { timestamps: true });

module.exports = mongoose.model('AlertChat', alertChatSchema);
