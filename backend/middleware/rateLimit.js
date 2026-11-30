// Lightweight per-process rate limiter for sensitive auth endpoints.
// For multi-instance production deployments, use a shared store (e.g. Redis).
const buckets = new Map();

const rateLimit = ({ windowMs = 15 * 60 * 1000, max = 5, message = 'Too many requests. Please try again later.' } = {}) => {
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({ message, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) });
    }
    return next();
  };
};

module.exports = rateLimit;
