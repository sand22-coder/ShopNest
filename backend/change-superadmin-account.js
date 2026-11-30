require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const User = require('./models/User');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

async function changeSuperAdminAccount() {
  try {
    const oldEmail = (await ask('Old Super Admin Email: '))
      .trim()
      .toLowerCase();

    const newEmail = (await ask('Your New Gmail: '))
      .trim()
      .toLowerCase();

    const newPassword = await ask('New ShopNest Password: ');

    if (!newEmail.includes('@') || !newEmail.includes('.')) {
      console.log('Please enter a valid email address.');
      return;
    }

    if (newPassword.length < 8) {
      console.log('Password must be at least 8 characters.');
      return;
    }

    await mongoose.connect(process.env.MONGO_URI);

    const superAdmin = await User.findOne({
      email: oldEmail,
    });

    if (!superAdmin) {
  console.log('Account database mein nahi mila.');
  return;
}

console.log('Account found. Current role:', superAdmin.role);

    const existingUser = await User.findOne({
      email: newEmail,
      _id: { $ne: superAdmin._id }
    });

    if (existingUser) {
      console.log('This new email is already used by another account.');
      return;
    }

    superAdmin.role = 'superadmin';
    
    superAdmin.email = newEmail;
    superAdmin.password = await bcrypt.hash(newPassword, 12);

    superAdmin.passwordChangedAt = new Date();
    superAdmin.tokenVersion = (superAdmin.tokenVersion || 0) + 1;

    superAdmin.passwordResetToken = null;
    superAdmin.passwordResetExpires = null;
    superAdmin.pendingEmail = null;
    superAdmin.emailChangeToken = null;
    superAdmin.emailChangeExpires = null;

    await superAdmin.save();

    console.log('Super Admin Email and Password updated successfully!');
    console.log('You can now login with your new Gmail and password.');

  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    await mongoose.disconnect().catch(() => {});
    rl.close();
  }
}

changeSuperAdminAccount();