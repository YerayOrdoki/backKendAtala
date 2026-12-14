const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('../backend/node_modules/bcryptjs');
const Item = require('../backend/models/Item');
const User = require('../backend/models/User');
const UserItem = require('../backend/models/UserItem');
const { konektatu, deskonektatu } = require('../backend/config/db');

const JSON_BIDEA = path.join(__dirname, 'data', 'items.json');

const ADIBIDEKO_ERABILTZAILEAK = [
  { name: 'Ane', lastName: 'Etxeberria', email: 'ane@adibidea.eus', password: 'Pasahitza123', hasiera: 0, kopurua: 5 },
  { name: 'Jon', lastName: 'Goikoetxea', email: 'jon@adibidea.eus', password: 'Pasahitza123', hasiera: 3, kopurua: 4 }
];

const IRUZKINAK = ['Oso ona', 'Dibertigarria', 'Normala', 'Ez zait gustatu', 'Gomendagarria'];

async function katalogoaKargatu() {
  const items = JSON.parse(await fs.readFile(JSON_BIDEA, 'utf-8'));
  console.log(`${items.length} item irakurri dira JSONetik.`);

  await Item.init();

  let berriak = 0;
  let eguneratuak = 0;

  for (const item of items) {
    const lehendik = await Item.findOneAndUpdate(
      { apiId: item.apiId },
      { $set: item },
      { upsert: true, runValidators: true, new: false }
    );
    if (lehendik) eguneratuak++;
    else berriak++;
  }

  console.log(`Berriak: ${berriak}, eguneratuak: ${eguneratuak}`);
  console.log(`Guztira datu-basean: ${await Item.countDocuments()}`);
}

async function erabiltzaileakKargatu() {
  await User.init();
  await UserItem.init();

  const katalogoa = await Item.find().sort({ apiId: 1 }).limit(20);
  let erabiltzaileBerriak = 0;
  let bildumaBerriak = 0;

  for (const adibidea of ADIBIDEKO_ERABILTZAILEAK) {
    let erabiltzailea = await User.findOne({ email: adibidea.email });

    if (!erabiltzailea) {
      erabiltzailea = await User.create({
        name: adibidea.name,
        lastName: adibidea.lastName,
        email: adibidea.email,
        password: await bcrypt.hash(adibidea.password, 12)
      });
      erabiltzaileBerriak++;
    }

    const aukeratuak = katalogoa.slice(adibidea.hasiera, adibidea.hasiera + adibidea.kopurua);

    for (const [indizea, item] of aukeratuak.entries()) {
      const emaitza = await UserItem.updateOne(
        { user: erabiltzailea._id, item: item._id },
        {
          $setOnInsert: {
            rating: (indizea % 5) + 1,
            comment: IRUZKINAK[indizea % IRUZKINAK.length],
            dateSaved: new Date()
          }
        },
        { upsert: true }
      );
      if (emaitza.upsertedCount > 0) bildumaBerriak++;
    }
  }

  console.log(`Erabiltzaile berriak: ${erabiltzaileBerriak}, bilduma-sarrera berriak: ${bildumaBerriak}`);
}

async function main() {
  await konektatu();
  await katalogoaKargatu();
  await erabiltzaileakKargatu();
  await deskonektatu();
}

main().catch(async (errorea) => {
  console.error('Seed-ak huts egin du:', errorea.message);
  await deskonektatu();
  process.exit(1);
});