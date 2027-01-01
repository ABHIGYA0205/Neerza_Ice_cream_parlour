const mongoose = require('mongoose');

// A pickup order a customer started on the website. Names and prices are copied
// in, so an old order stays correct after a product changes.
const orderSchema = new mongoose.Schema({
  // Made by the customer's browser, so sending the same order twice saves it once.
  key: { type: String, required: true, unique: true, match: /^[0-9a-f-]{36}$/ },
  code: { type: String, required: true },
  // Set when the customer was signed in. Guests have none.
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  customerName: {
    type: String,
    required: [true, 'Please enter your name'],
    trim: true,
    maxlength: [60, 'Name is too long'],
  },
  phone: {
    type: String,
    required: [true, 'Please enter your phone number'],
    match: [/^\+?\d{10,15}$/, 'Please enter a valid phone number'],
  },
  items: [{
    _id: false,
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    pack: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, max: 99 },
  }],
  total: { type: Number, required: true, min: 0 },
  // What the customer's cart said. It differs if a price changed meanwhile.
  shownTotal: { type: Number, min: 0 },
  status: { type: String, enum: ['new', 'ready', 'done', 'cancelled'], default: 'new' },
  doneAt: Date,
}, { timestamps: true });

orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ phone: 1, createdAt: -1 });
orderSchema.index({ doneAt: -1 });
orderSchema.index({ customer: 1, createdAt: -1 }, { partialFilterExpression: { customer: { $exists: true } } });

module.exports = mongoose.model('Order', orderSchema);
