const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/login');

const username = process.argv[2];
const password = process.argv[3];
const dbName = process.env.ADMIN_DB_NAME || process.env.SOURCE_DB_NAME || 'test';

if (!username || !password) {
  console.error('Usage: node createAdmin.js <username> <password>');
  process.exit(1);
}

const uri = process.env.CONNECTION_STRING;
if (!uri) {
  console.error('Missing CONNECTION_STRING in .env');
  process.exit(1);
}

async function createAdmin() {
  try {
    await mongoose.connect(uri, {
      dbName,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const existing = await User.findOne({ username });
    if (existing) {
      console.error(`User with username \"${username}\" already exists in DB ${dbName}`);
      process.exit(1);
    }

    const hashed = await bcrypt.hash(password, 10);
    const admin = await User.create({
      username,
      password: hashed,
      role: 'Admin',
    });

    console.log('New admin user created successfully:');
    console.log({ id: admin._id.toString(), username: admin.username, role: admin.role, db: dbName });
  } catch (err) {
    console.error('Failed to create admin:', err.message || err);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

createAdmin();
