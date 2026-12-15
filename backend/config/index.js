const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const beharrezkoak = ['MONGODB_URI', 'SESSION_SECRET'];


const faltak = beharrezkoak.filter((gakoa) => !process.env[gakoa]);
if (faltak.length > 0) {
  throw new Error(`Ingurune-aldagai hauek falta dira .env fitxategian: ${faltak.join(', ')}`);
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  mongodbUri: process.env.MONGODB_URI,
  sessionSecret: process.env.SESSION_SECRET,
  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD
};