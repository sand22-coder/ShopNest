// Admins and Super Admins can manage products.
const admin = (req, res, next) => {
  if (req.user && ['admin', 'superadmin'].includes(req.user.role)) {
    return next();
  }
  return res.status(403).json({ message: 'Not authorized for admin access' });
};

// Only the Super Admin can manage accounts, orders, customers and settings.
const superAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'superadmin') {
    return next();
  }
  return res.status(403).json({ message: 'Super Admin permission required' });
};

module.exports = { admin, superAdmin };
