const mongoose = require('mongoose');

// Something a customer asked the shop to get for them.
const productRequestSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: [true, 'Please tell us which product you want'],
    trim: true,
    maxlength: [120, 'Product name is too long'],
  },
  packSize: { type: String, default: '', trim: true, maxlength: [60, 'Pack size is too long'] },
  note: { type: String, default: '', trim: true, maxlength: [300, 'Note is too long'] },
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
  status: { type: String, enum: ['new', 'done', 'declined'], default: 'new' },
}, { timestamps: true });

productRequestSchema.index({ status: 1, createdAt: -1 });
productRequestSchema.index({ phone: 1, createdAt: -1 });

module.exports = mongoose.model('ProductRequest', productRequestSchema);
