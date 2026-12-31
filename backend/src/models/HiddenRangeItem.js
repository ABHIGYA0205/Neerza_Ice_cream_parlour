const mongoose = require('mongoose');

// An item from the built-in Amul range that the shop does not want to show.
const hiddenRangeItemSchema = new mongoose.Schema({
  rangeId: { type: String, required: true, unique: true, maxlength: 160 },
}, { timestamps: true });

module.exports = mongoose.model('HiddenRangeItem', hiddenRangeItemSchema);
