const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
  passwordResetToken: { type: String, default: null },
  passwordResetExpires: { type: Date, default: null },
  pendingEmail: { type: String, default: null, lowercase: true, trim: true },
  emailChangeToken: { type: String, default: null },
  emailChangeExpires: { type: Date, default: null },
  passwordChangedAt: { type: Date, default: null },
  tokenVersion: { type: Number, default: 0 },
  profileImage: {type: String,default: ""}
}, { timestamps: true });

// Database-level guard against accidentally creating more than one Super Admin.
userSchema.index(
  { role: 1 },
  { unique: true, partialFilterExpression: { role: 'superadmin' } }
);

module.exports = mongoose.model('User', userSchema);
