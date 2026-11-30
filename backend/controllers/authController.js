const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const generateToken = (user) => jwt.sign({ id: user._id, ver: user.tokenVersion || 0 }, process.env.JWT_SECRET, { expiresIn: '30d' });
const safeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  token: generateToken(user)
});
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const frontendUrl = () => (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/$/, '');

const registerUser = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || password.length < 8) {
      return res.status(400).json({ message: 'Name, valid email and password (minimum 8 characters) are required' });
    }
    if (await User.findOne({ email })) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword, role: 'user' });

    // Preserve the existing welcome email feature; account creation does not depend on email delivery.
    const message = `<h2>Welcome to ShopNest, ${name.replace(/[<>]/g, '')}!</h2><p>Thank you for registering.</p>`;
    await sendEmail({ email: user.email, subject: 'Welcome to ShopNest', message });

    return res.status(201).json(safeUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    console.log('Forgot password request received');

const user = await User.findOne({ email });

console.log('User found in database:', !!user);

    if (user && await bcrypt.compare(password, user.password)) {
      return res.json(safeUser(user));
    }
    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Super Admin-only customer list/detail/delete
const getUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'user' }).select('-password -passwordResetToken -emailChangeToken');
    return res.json(users);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'user' })
      .select('-password -passwordResetToken -emailChangeToken');
    if (!user) return res.status(404).json({ message: 'Customer not found' });
    return res.json(user);
  } catch (error) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.role !== 'user') return res.status(403).json({ message: 'Admin accounts cannot be deleted here' });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(403).json({ message: 'You cannot delete your own account' });
    }
    await user.deleteOne();
    return res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
};

// One-time bootstrap: requires SUPERADMIN_SETUP_KEY in backend environment.
const setupSuperAdmin = async (req, res) => {
  try {
    const setupKey = process.env.SUPERADMIN_SETUP_KEY;
    if (!setupKey) return res.status(503).json({ message: 'Super Admin setup is disabled. Set SUPERADMIN_SETUP_KEY in backend environment.' });
    if (await User.exists({ role: 'superadmin' })) {
      return res.status(409).json({ message: 'Super Admin has already been set up.' });
    }
    const suppliedKey = String(req.body.setupKey || '');
    const keyBuffer = Buffer.from(setupKey);
    const suppliedBuffer = Buffer.from(suppliedKey);
    if (keyBuffer.length !== suppliedBuffer.length || !crypto.timingSafeEqual(keyBuffer, suppliedBuffer)) {
      return res.status(403).json({ message: 'Invalid setup key' });
    }

    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!name || !email || password.length < 8) {
      return res.status(400).json({ message: 'Name, email and password (minimum 8 characters) are required' });
    }
    let user = await User.findOne({ email });
    const hashedPassword = await bcrypt.hash(password, 12);
    if (user) {
      // With the one-time setup key, an existing customer account can become the owner account.
      user.name = name;
      user.password = hashedPassword;
      user.role = 'superadmin';
      user.passwordChangedAt = new Date();
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      await user.save();
    } else {
      user = await User.create({
        name, email, password: hashedPassword, role: 'superadmin'
      });
    }
    return res.status(201).json({ message: 'Super Admin created. Save your credentials safely.', user: safeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Admin management
const getAdmins = async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('name email role createdAt');
    return res.json(admins);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const createAdmin = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    if (!name || !email || password.length < 8) {
      return res.status(400).json({ message: 'Name, email and password (minimum 8 characters) are required' });
    }

    let user = await User.findOne({ email });
    if (user && user.role !== 'user') return res.status(409).json({ message: 'This email already belongs to an Admin account' });
    if (await User.countDocuments({ role: 'admin' }) >= 3) {
      return res.status(409).json({ message: 'The team limit is 3 additional Admin accounts.' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    if (user) {
      user.name = name;
      user.password = hashedPassword;
      user.role = 'admin';
      user.passwordChangedAt = new Date();
      user.tokenVersion = (user.tokenVersion || 0) + 1;
      await user.save();
    } else {
      user = await User.create({ name, email, password: hashedPassword, role: 'admin' });
    }

    return res.status(201).json({
      message: 'Admin account created. Share credentials securely.',
      admin: { _id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const removeAdmin = async (req, res) => {
  try {
    const adminUser = await User.findById(req.params.id);
    if (!adminUser) return res.status(404).json({ message: 'Admin not found' });
    if (adminUser.role !== 'admin') return res.status(403).json({ message: 'Only regular Admin accounts can be removed here' });
    if (adminUser._id.toString() === req.user._id.toString()) return res.status(403).json({ message: 'You cannot remove your own account' });

    adminUser.role = 'user';
    adminUser.passwordChangedAt = new Date();
    adminUser.tokenVersion = (adminUser.tokenVersion || 0) + 1;
    await adminUser.save();
    return res.json({ message: 'Admin access removed. Account is now a normal customer.' });
  } catch (error) {
    return res.status(400).json({ message: 'Invalid Admin ID' });
  }
};

const getAccount = async (req, res) => res.json({ _id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role });

const updateAccountName = async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Name is required' });
    const user = await User.findByIdAndUpdate(req.user._id, { name }, { new: true, runValidators: true });
    return res.json({ message: 'Name updated successfully', account: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};

const changePassword = async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');
    if (newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
    const user = await User.findById(req.user._id);
    if (!await bcrypt.compare(currentPassword, user.password)) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    return res.json({ message: 'Password changed. Please log in again.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const requestEmailChange = async (req, res) => {
  try {
    const newEmail = String(req.body.newEmail || '').trim().toLowerCase();
    const currentPassword = String(req.body.currentPassword || '');
    if (!newEmail || !/^\S+@\S+\.\S+$/.test(newEmail)) return res.status(400).json({ message: 'Enter a valid new email address' });
    if (newEmail === req.user.email) return res.status(400).json({ message: 'This is already your current email' });
    if (await User.exists({ email: newEmail })) return res.status(409).json({ message: 'This email is already in use' });

    const user = await User.findById(req.user._id);
    if (!await bcrypt.compare(currentPassword, user.password)) return res.status(401).json({ message: 'Current password is incorrect' });

    const token = crypto.randomBytes(32).toString('hex');
    user.pendingEmail = newEmail;
    user.emailChangeToken = hashToken(token);
    user.emailChangeExpires = Date.now() + 30 * 60 * 1000;
    await user.save();

    const link = `${frontendUrl()}/verify-email-change?id=${user._id}&token=${token}`;
    const sent = await sendEmail({
      email: newEmail,
      subject: 'Verify your ShopNest email change',
      message: `<h2>Verify your new ShopNest email</h2><p>Click the link below within 30 minutes to confirm this email address.</p><p><a href="${link}">Verify new email</a></p><p>If you did not request this, ignore this email.</p>`
    });
    if (!sent) return res.status(503).json({ message: 'Email could not be sent. Check GMAIL_USER and GMAIL_PASS in backend environment.' });
    return res.json({ message: 'Verification link sent to your new email address.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const verifyEmailChange = async (req, res) => {
  try {
    const { id, token } = req.query;
    const user = await User.findById(id);
    if (!user || !user.pendingEmail || !user.emailChangeToken || !user.emailChangeExpires ||
        user.emailChangeExpires.getTime() < Date.now() ||
        user.emailChangeToken !== hashToken(String(token || ''))) {
      return res.status(400).json({ message: 'Verification link is invalid or expired' });
    }
    if (await User.exists({ email: user.pendingEmail, _id: { $ne: user._id } })) {
      return res.status(409).json({ message: 'This email is already in use' });
    }
    user.email = user.pendingEmail;
    user.pendingEmail = null;
    user.emailChangeToken = null;
    user.emailChangeExpires = null;
    user.passwordChangedAt = new Date(); // require a fresh login after account identity changes
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    return res.json({ message: 'Email updated successfully. Please log in again with your new email.' });
  } catch (error) {
    return res.status(400).json({ message: 'Unable to verify email change' });
  }
};

const forgotPassword = async (req, res) => {
  const genericMessage = 'If an account exists for that email, a password reset link has been sent.';
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user) return res.json({ message: genericMessage });

    const token = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = hashToken(token);
    user.passwordResetExpires = Date.now() + 30 * 60 * 1000;
    await user.save();

    const link = `${frontendUrl()}/reset-password?token=${token}`;
    const sent = await sendEmail({
      email: user.email,
      subject: 'Reset your ShopNest password',
      message: `<h2>Password reset</h2><p>Use the link below within 30 minutes to set a new password.</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, ignore this email.</p>`
    });
    if (!sent) console.error('Password reset email delivery failed. Check Gmail SMTP environment settings.');
    return res.json({ message: genericMessage });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    return res.json({ message: genericMessage });
  }
};

const resetPassword = async (req, res) => {
  try {
    const token = String(req.body.token || '');
    const password = String(req.body.password || '');
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    if (!token) return res.status(400).json({ message: 'Reset token is required' });

    const user = await User.findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ message: 'Reset link is invalid or expired. Request a new one.' });

    user.password = await bcrypt.hash(password, 12);
    user.passwordChangedAt = new Date();
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();
    return res.json({ message: 'Password reset successfully. Please log in with your new password.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser, loginUser, getUsers, getUserById, deleteUser,
  setupSuperAdmin, getAdmins, createAdmin, removeAdmin,
  getAccount, updateAccountName, changePassword,
  requestEmailChange, verifyEmailChange, forgotPassword, resetPassword
};
