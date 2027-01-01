const crypto = require('crypto');
const dotenv = require('dotenv');
dotenv.config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/amul-store',
  // Without a secret, use a random one: logins end on restart but can't be forged.
  jwtSecret: process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex'),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  // From @BotFather. Leave empty to switch alerts off.
  telegramToken: (process.env.TELEGRAM_BOT_TOKEN || '').trim(),
  telegramApi: process.env.TELEGRAM_API || 'https://api.telegram.org',
  // Lets customers sign in with Google. Not a secret: the website shows it too.
  // Keep it the same as googleClientId in frontend/src/lib/store.js.
  googleClientId: (process.env.GOOGLE_CLIENT_ID || '239985755201-g5j6fpcjnk59rp6hqn92e97imrlr615h.apps.googleusercontent.com').trim(),
  googleKeysUrl: process.env.GOOGLE_KEYS_URL || 'https://www.googleapis.com/oauth2/v3/certs',
  // Google accounts that see a link to the admin page. The admin password is still needed.
  adminEmails: (process.env.ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean),
  storePhone: process.env.STORE_PHONE || '918209524367',
  storeName: process.env.STORE_NAME || 'Neerza Amul Ice Cream Parlour',
  frontendUrl: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : ['http://localhost:3000'],
};
