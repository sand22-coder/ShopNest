require('dotenv').config();

const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const User = require('./models/User');

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Connected Database:', mongoose.connection.name);
    console.log('User Collection:', User.collection.name);

    const users = await User.find({})
      .select('name email role')
      .lean();

    console.log('\nUsers found:', users.length);

    users.forEach(user => {
      console.log({
        name: user.name,
        email: user.email,
        role: user.role
      });
    });

  } catch (error) {
    console.log('Error:', error.message);
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

checkUsers();