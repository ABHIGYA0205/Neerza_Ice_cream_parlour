const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config/env');

const HOUR = 60 * 60 * 1000;
let keys = new Map();
let fetchedAt = 0;
let fetching = null;

async function fetchKeys() {
  const response = await fetch(config.googleKeysUrl, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Google keys answered ${response.status}`);
  const { keys: list } = await response.json();
  keys = new Map(list.map((jwk) => [jwk.kid, crypto.createPublicKey({ key: jwk, format: 'jwk' })]));
  fetchedAt = Date.now();
}

// Google signs each sign-in with one of a few keys, and changes them now and then.
async function googleKey(kid) {
  const age = Date.now() - fetchedAt;
  // An unknown key may be a new one, but made-up keys must not flood Google.
  if (age > 6 * HOUR || (!keys.has(kid) && age > 30 * 1000)) {
    // People signing in at the same moment wait for the same answer.
    fetching ||= fetchKeys().finally(() => { fetching = null; });
    try {
      await fetching;
    } catch (error) {
      console.error('Could not fetch Google sign-in keys:', error.message);
      if (!keys.has(kid)) throw Object.assign(new Error('Google could not be reached. Please try again.'), { status: 503 });
    }
  }
  return keys.get(kid);
}

/**
 * Checks that Google really issued this sign-in, for this website, just now.
 * Returns { googleId, email, name }, or null when it can't be trusted.
 */
async function readGoogleSignIn(credential) {
  if (typeof credential !== 'string' || credential.length > 5000) return null;
  const kid = jwt.decode(credential, { complete: true })?.header?.kid;
  if (typeof kid !== 'string') return null;
  const key = await googleKey(kid);
  if (!key) return null;
  try {
    const claims = jwt.verify(credential, key, {
      algorithms: ['RS256'],
      audience: config.googleClientId,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      clockTolerance: 30,
    });
    if (!claims.sub || !claims.email || claims.email_verified !== true) return null;
    return { googleId: claims.sub, email: claims.email, name: String(claims.name || claims.email.split('@')[0]).slice(0, 60) };
  } catch {
    return null;
  }
}

module.exports = { readGoogleSignIn };
