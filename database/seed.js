const fs = require('fs/promises');
const path = require('path');
const Item = require('../backend/models/Item');
const { konektatu, deskonektatu } = require('../backend/config/db');

const JSON_BIDEA = path.join(__dirname, 'data', 'items.json');

async function main() {
  const items = JSON.parse(await fs.readFile(JSON_BIDEA, 'utf-8'));
  console.log(`${items.length} item irakurri dira JSONetik.`);

  await konektatu();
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
  await deskonektatu();
}

main().catch(async (errorea) => {
  console.error('Seed-ak huts egin du:', errorea.message);
  await deskonektatu();
  process.exit(1);
});