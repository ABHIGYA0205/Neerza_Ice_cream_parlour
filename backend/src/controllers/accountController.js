const Customer = require('../models/Customer');
const Order = require('../models/Order');
const config = require('../config/env');
const { readGoogleSignIn } = require('../utils/google');
const { customerToken } = require('../middleware/customer');

const MAX_WISHLIST = 300;

const details = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  // Only shows a link. It gives no access: admin pages check the admin login.
  ...(config.adminEmails.includes(customer.email) && { adminLink: true }),
});

// @desc    Sign in or sign up with Google
// @route   POST /api/account/google
exports.signIn = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  if (!config.googleClientId) return res.status(503).json({ message: 'Sign-in is not set up yet' });
  const google = await readGoogleSignIn(req.body?.credential);
  if (!google) return res.status(401).json({ message: 'Google sign-in did not work. Please try again.' });

  const { googleId, email, name } = google;
  const save = () => Customer.findOneAndUpdate(
    { googleId },
    { $set: { email, name } },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
  const customer = await save().catch((error) => {
    // Two first sign-ins at the same moment. The account exists by now.
    if (error.code === 11000) return save();
    throw error;
  });
  res.json({ token: customerToken(customer._id), customer: details(customer) });
};

const ids = (value) => (Array.isArray(value) && value.length <= MAX_WISHLIST
  && value.every((id) => typeof id === 'string' && /^[\w-]{1,120}$/.test(id)) ? value : null);

// @desc    Send wishlist changes and get the full list back
// @route   PATCH /api/account/wishlist
exports.updateWishlist = async (req, res) => {
  const add = ids(req.body?.add ?? []);
  const remove = ids(req.body?.remove ?? []);
  if (!add || !remove) return res.status(400).json({ message: 'That wishlist could not be read' });

  let { customer } = req;
  if (add.length || remove.length) {
    // One step in the database, so two phones can't undo each other's changes.
    customer = await Customer.findByIdAndUpdate(customer._id, [{
      $set: {
        wishlist: {
          $slice: [{
            $concatArrays: [
              { $filter: { input: '$wishlist', cond: { $not: { $in: ['$$this', { $literal: [...add, ...remove] }] } } } },
              { $literal: [...new Set(add)].filter((id) => !remove.includes(id)) },
            ],
          }, -MAX_WISHLIST],
        },
      },
    }], { returnDocument: 'after', updatePipeline: true });
    if (!customer) return res.status(401).json({ message: 'Please sign in again' });
  }
  res.json({ customer: details(customer), wishlist: customer.wishlist });
};

// @desc    The customer's own orders
// @route   GET /api/account/orders
exports.getOrders = async (req, res) => {
  const orders = await Order.find({ customer: req.customer._id })
    .sort({ createdAt: -1 })
    .limit(50)
    .select('code status items total createdAt')
    .lean();
  res.json({ orders });
};

// @desc    Delete the account. The shop keeps the orders, no longer linked to it.
// @route   DELETE /api/account
exports.deleteAccount = async (req, res) => {
  await Order.updateMany({ customer: req.customer._id }, { $unset: { customer: 1 } });
  await req.customer.deleteOne();
  res.json({ message: 'Account deleted' });
};
