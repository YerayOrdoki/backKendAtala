const bcrypt = require('bcryptjs');
const User = require('../models/User');
const config = require('../config');

async function hasierakoAdminSortu() {
  if (!config.adminEmail || !config.adminPassword) {
    console.warn('ADMIN_EMAIL edo ADMIN_PASSWORD falta da: ez da admin-ik sortu');
    return;
  }

  const badago = await User.exists({ role: 'admin' });
  if (badago) return;

  const hash = await bcrypt.hash(config.adminPassword, 12);
  await User.create({
    name: 'Admin',
    lastName: 'Nagusia',
    email: config.adminEmail,
    password: hash,
    role: 'admin'
  });
  console.log(`Hasierako admin sortuta: ${config.adminEmail}`);
}

module.exports = { hasierakoAdminSortu };