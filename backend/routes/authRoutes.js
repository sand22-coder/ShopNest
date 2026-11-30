const express = require('express');
const {
  registerUser, loginUser, getUsers, getUserById, deleteUser,
  setupSuperAdmin, getAdmins, createAdmin, removeAdmin,
  getAccount, updateAccountName, changePassword,
  requestEmailChange, verifyEmailChange, forgotPassword, resetPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { superAdmin } = require('../middleware/adminMiddleware');
const rateLimit = require('../middleware/rateLimit');
const resetLimiter = rateLimit({ max: 5, message: 'Too many password reset requests. Try again in 15 minutes.' });
const setupLimiter = rateLimit({ max: 8, message: 'Too many setup attempts. Try again later.' });

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

// Initial Super Admin setup is one-time and protected by SUPERADMIN_SETUP_KEY.
router.post('/setup-superadmin', setupLimiter, setupSuperAdmin);

// Password recovery is available to every role, including customers.
router.post(
  '/forgot-password',
  (req, res, next) => {
    console.log("🔥 FORGOT PASSWORD ROUTE HIT");
    next();
  },
  resetLimiter,
  forgotPassword
);
router.post('/reset-password', resetLimiter, resetPassword);

// Verify new email from the emailed link.
router.get('/verify-email-change', verifyEmailChange);

// Account settings for any signed-in account.
router.get('/account', protect, getAccount);
router.put('/account/name', protect, updateAccountName);
router.put('/account/password', protect, changePassword);
router.post('/account/email/request', protect, requestEmailChange);

// Super Admin-only customer and Admin management.
router.get('/users', protect, superAdmin, getUsers);
router.get('/users/:id', protect, superAdmin, getUserById);
router.delete('/users/:id', protect, superAdmin, deleteUser);

router.get('/admins', protect, superAdmin, getAdmins);
router.post('/admins', protect, superAdmin, createAdmin);
router.delete('/admins/:id', protect, superAdmin, removeAdmin);

module.exports = router;
