const mongoose = require('mongoose');
const config = require('./index');

async function konektatu() {
  try {
    await mongoose.connect(config.mongodbUri);
    console.log('MongoDBra konektatuta:', mongoose.connection.name);
  } catch (errorea) {
    console.error('Ezin izan da MongoDBra konektatu:', errorea.message);
    throw errorea;
  }
}

async function deskonektatu() {
  await mongoose.disconnect();
}

mongoose.connection.on('error', (errorea) => {
  console.error('MongoDB konexio-errorea:', errorea.message);
});

module.exports = { konektatu, deskonektatu };