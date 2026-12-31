const ProductRequest = require('../models/ProductRequest');
const { alertShop } = require('../utils/telegram');

const DAY = 24 * 60 * 60 * 1000;
const MAX_PER_PHONE_PER_DAY = 10;

const text = (value) => (typeof value === 'string' ? value.trim() : '');
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((entry) => entry.message).join('. ');
    return res.status(400).json({ message });
  }
  if (error.name === 'CastError') return res.status(404).json({ message: 'Request not found' });
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

// @desc    Ask the shop for a product
// @route   POST /api/requests
exports.createRequest = async (req, res) => {
  try {
    const body = req.body || {};
    const entry = new ProductRequest({
      productName: text(body.productName),
      packSize: text(body.packSize),
      note: text(body.note),
      customerName: text(body.customerName),
      phone: text(body.phone).replace(/[\s().-]/g, ''),
    });
    await entry.validate();

    const recent = { phone: entry.phone, createdAt: { $gte: new Date(Date.now() - DAY) } };
    const [duplicate, count] = await Promise.all([
      ProductRequest.exists({
        ...recent,
        status: 'new',
        packSize: entry.packSize,
        productName: new RegExp(`^${escapeRegex(entry.productName)}$`, 'i'),
      }),
      ProductRequest.countDocuments(recent),
    ]);
    // Pressing the button twice should not give the shop two identical requests.
    if (duplicate) return res.json({ message: 'We already have this request' });
    if (count >= MAX_PER_PHONE_PER_DAY) {
      return res.status(429).json({ message: 'That is a lot of requests for one day. Please message us on WhatsApp.' });
    }

    await entry.save();
    res.status(201).json({ message: 'Request received' });
    alertShop([
      `🙋 New request: ${entry.productName}${entry.packSize ? ` (${entry.packSize})` : ''}`,
      ...(entry.note ? [`Note: ${entry.note}`] : []),
      '',
      `${entry.customerName} · ${entry.phone}`,
    ].join('\n'), '/admin/requests');
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    List requests (admin)
// @route   GET /api/requests
exports.getRequests = async (req, res) => {
  try {
    const [requests, newCount] = await Promise.all([
      ProductRequest.find().sort({ createdAt: -1 }).limit(300).lean(),
      ProductRequest.countDocuments({ status: 'new' }),
    ]);
    res.json({ requests, newCount });
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Mark a request as new, done or declined (admin)
// @route   PATCH /api/requests/:id
exports.updateRequest = async (req, res) => {
  try {
    const entry = await ProductRequest.findByIdAndUpdate(
      req.params.id,
      { $set: { status: String(req.body?.status) } },
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ message: 'Request not found' });
    res.json(entry);
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Delete a request (admin)
// @route   DELETE /api/requests/:id
exports.deleteRequest = async (req, res) => {
  try {
    const entry = await ProductRequest.findByIdAndDelete(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Request deleted' });
  } catch (error) {
    sendError(res, error);
  }
};
