const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ProductRequest = require('../models/ProductRequest');
const { alertShop } = require('../utils/telegram');

const DAY = 24 * 60 * 60 * 1000;
const INDIA = 5.5 * 60 * 60 * 1000;
const MAX_PER_PHONE_PER_DAY = 10;

const text = (value) => (typeof value === 'string' ? value.trim() : '');
// Stock is held from the moment an order is packed.
const holdsStock = (status) => status === 'ready' || status === 'done';

function sendError(res, error) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((entry) => entry.message).join('. ');
    return res.status(400).json({ message });
  }
  if (error.name === 'CastError') return res.status(404).json({ message: 'Order not found' });
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}

/** Reads the cart into { productId: qty }, or null if it makes no sense. */
function readCart(items) {
  if (!Array.isArray(items) || !items.length || items.length > 60) return null;
  const cart = new Map();
  for (const item of items) {
    const id = text(item?.id);
    const qty = item?.qty;
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1) return null;
    cart.set(id, (cart.get(id) || 0) + qty);
    if (cart.get(id) > 99) return null;
  }
  return cart;
}

function orderAlert(order) {
  return [
    `🛒 New order ${order.code} · ₹${order.total}`,
    ...order.items.map((item) => `${item.qty} × ${item.name}${item.pack ? ` (${item.pack})` : ''}`),
    '',
    `${order.customerName} · ${order.phone}`,
  ].join('\n');
}

// @desc    Save a pickup order from the website
// @route   POST /api/orders
exports.createOrder = async (req, res) => {
  try {
    const body = req.body || {};
    const key = text(body.key).toLowerCase();
    const cart = readCart(body.items);
    if (!cart || !/^[0-9a-f-]{36}$/.test(key)) return res.status(400).json({ message: 'Your cart could not be read' });

    const saved = await Order.findOne({ key }).select('code').lean();
    if (saved) return res.json({ code: saved.code });

    // Names and prices come from our own records, never from the browser.
    const products = await Product.find({ _id: { $in: [...cart.keys()] } });
    if (products.length !== cart.size) return res.status(400).json({ message: 'Something in your cart is no longer sold' });
    const items = products.map((product) => ({
      product: product._id,
      name: product.name,
      pack: product.quantity,
      price: product.discountedPrice,
      qty: cart.get(String(product._id)),
    }));
    const shown = Number(body.shownTotal);
    const order = new Order({
      key,
      code: key.slice(0, 5).toUpperCase(),
      customerName: text(body.customerName),
      phone: text(body.phone).replace(/[\s().-]/g, ''),
      items,
      total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
      shownTotal: Number.isFinite(shown) && shown >= 0 ? shown : undefined,
    });
    await order.validate();

    const today = await Order.countDocuments({ phone: order.phone, createdAt: { $gte: new Date(Date.now() - DAY) } });
    if (today >= MAX_PER_PHONE_PER_DAY) {
      return res.status(429).json({ message: 'That is a lot of orders for one day. Please message us on WhatsApp.' });
    }

    try {
      await order.save();
    } catch (error) {
      // The same order arrived twice at the same moment.
      if (error.code === 11000) return res.json({ code: order.code });
      throw error;
    }
    res.status(201).json({ code: order.code });
    alertShop(orderAlert(order), '/admin/orders');
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Orders and sales figures (admin)
// @route   GET /api/orders
exports.getOrders = async (req, res) => {
  try {
    const now = Date.now();
    const midnight = new Date(Math.floor((now + INDIA) / DAY) * DAY - INDIA);
    const weekStart = new Date(midnight.getTime() - 6 * DAY);
    const sales = (from) => Order.aggregate([
      { $match: { status: 'done', doneAt: { $gte: from } } },
      { $group: { _id: null, orders: { $sum: 1 }, total: { $sum: '$total' } } },
      { $project: { _id: 0 } },
    ]).then(([row]) => row || { orders: 0, total: 0 });
    const [open, closed, today, week, best] = await Promise.all([
      // Unfinished orders always show, however many finished ones there are.
      Order.find({ status: { $in: ['new', 'ready'] } }).sort({ createdAt: -1 }).limit(500).lean(),
      Order.find({ status: { $in: ['done', 'cancelled'] } }).sort({ createdAt: -1 }).limit(200).lean(),
      sales(midnight),
      sales(weekStart),
      Order.aggregate([
        { $match: { status: 'done', doneAt: { $gte: new Date(now - 30 * DAY) } } },
        { $unwind: '$items' },
        { $group: { _id: '$items.product', name: { $last: '$items.name' }, sold: { $sum: '$items.qty' } } },
        { $sort: { sold: -1, name: 1 } },
        { $limit: 5 },
      ]),
    ]);
    res.json({ orders: [...open, ...closed], today, week, best });
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    How many orders and requests are waiting (admin)
// @route   GET /api/orders/waiting
exports.getWaiting = async (req, res) => {
  try {
    const [orders, requests] = await Promise.all([
      Order.countDocuments({ status: 'new' }),
      ProductRequest.countDocuments({ status: 'new' }),
    ]);
    res.json({ orders, requests });
  } catch (error) {
    sendError(res, error);
  }
};

async function takeStock(order) {
  for (const item of order.items) {
    const full = await Product.findOneAndUpdate(
      { _id: item.product, stock: { $gte: item.qty } }, { $inc: { stock: -item.qty } }
    );
    if (full) {
      item.taken = item.qty;
    } else {
      // The count was already too low, so it stops at zero.
      const before = await Product.findOneAndUpdate({ _id: item.product }, { $set: { stock: 0 } });
      item.taken = before ? before.stock : 0;
    }
  }
}

async function returnStock(order) {
  for (const item of order.items) {
    if (item.taken) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.taken } });
    item.taken = 0;
  }
}

// @desc    Move an order along and keep the stock count right (admin)
// @route   PATCH /api/orders/:id
exports.updateOrder = async (req, res) => {
  try {
    const status = String(req.body?.status);
    if (!Order.schema.path('status').enumValues.includes(status)) return res.status(400).json({ message: 'Unknown status' });

    // Returns the order as it was. A double tap finds nothing, so stock moves once.
    const before = await Order.findOneAndUpdate(
      { _id: req.params.id, status: { $ne: status } },
      status === 'done' ? { $set: { status, doneAt: new Date() } } : { $set: { status }, $unset: { doneAt: 1 } }
    );
    if (before && holdsStock(before.status) !== holdsStock(status)) {
      if (holdsStock(status)) await takeStock(before);
      else await returnStock(before);
      await Order.updateOne({ _id: before._id }, { $set: { items: before.items } });
    }
    const order = await Order.findById(req.params.id).lean();
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (error) {
    sendError(res, error);
  }
};

// @desc    Delete a finished or cancelled order (admin)
// @route   DELETE /api/orders/:id
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({ _id: req.params.id, status: { $in: ['done', 'cancelled'] } });
    if (!order) return res.status(404).json({ message: 'Only picked up or cancelled orders can be deleted' });
    res.json({ message: 'Order deleted' });
  } catch (error) {
    sendError(res, error);
  }
};
