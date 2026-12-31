const AlertChat = require('../models/AlertChat');
const config = require('../config/env');

// The token is part of the address, so never log or return the address or a raw error.
async function call(method, body) {
  if (!config.telegramToken) throw new Error('Telegram is not set up on the server');
  let result;
  try {
    const response = await fetch(`${config.telegramApi}/bot${config.telegramToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {}),
      signal: AbortSignal.timeout(10000),
    });
    result = await response.json();
  } catch {
    throw new Error('Telegram did not answer');
  }
  if (!result.ok) throw new Error(`Telegram said: ${result.description || 'unknown error'}`);
  return result.result;
}

function send(chatId, text, page) {
  // Telegram refuses buttons that open a localhost address.
  const site = config.frontendUrl.map((url) => url.trim().replace(/\/$/, '')).find((url) => url.startsWith('https://'));
  return call('sendMessage', {
    chat_id: chatId,
    // Plain text on purpose: customers' words can't add links or formatting.
    text: text.slice(0, 3500),
    link_preview_options: { is_disabled: true },
    ...(site && page && { reply_markup: { inline_keyboard: [[{ text: 'Open in admin', url: `${site}${page}` }]] } }),
  });
}

// Never throws and is never waited for, so a Telegram problem can't block a customer.
async function alertShop(text, page) {
  if (!config.telegramToken) return;
  try {
    const chats = await AlertChat.find().lean();
    const results = await Promise.allSettled(chats.map((chat) => send(chat.chatId, text, page)));
    results.filter((entry) => entry.status === 'rejected')
      .forEach((entry) => console.error('Alert not sent:', entry.reason.message));
  } catch (error) {
    console.error('Alert not sent:', error.message);
  }
}

module.exports = { call, send, alertShop };
