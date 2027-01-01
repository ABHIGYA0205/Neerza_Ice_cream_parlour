const mongoose = require('mongoose');

// Someone who signed in with Google. Kept apart from User, which holds the
// shop's admins, so a customer account can never become an admin.
const customerSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true, maxlength: 60 },
  // From their last order, so the next one is quicker on any phone.
  phone: { type: String, default: '' },
  // Product ids. Some belong to range items that only exist on the website.
  wishlist: { type: [String], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);
