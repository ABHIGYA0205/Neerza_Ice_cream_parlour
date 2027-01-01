const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const config = require('../config/env');

// The audience keeps customer logins and admin logins from working for each other.
const AUDIENCE = 'customer';

const customerToken = (id) => jwt.sign({}, config.jwtSecret, { subject: String(id), audience: AUDIENCE, expiresIn: '90d' });

/** The signed-in customer, or null for a guest. */
async function readCustomer(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  let id;
  try {
    id = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'], audience: AUDIENCE }).sub;
  } catch {
    return null;
  }
  return Customer.findById(id);
}

const customerOnly = async (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  req.customer = await readCustomer(req);
  if (!req.customer) return res.status(401).json({ message: 'Please sign in again' });
  next();
};

module.exports = { customerToken, readCustomer, customerOnly };
