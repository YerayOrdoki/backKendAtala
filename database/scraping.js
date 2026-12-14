const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

const API_URL = 'https://www.freetogame.com/api/games';
const JSON_BIDEA = path.join(__dirname, 'data', 'items.json');
const IRUDI_KARPETA = path.join(__dirname, '..', 'backend', 'public', 'images');
const ESKAERA_SEGUNDOKO = 10;

// Throttling: ilara bat eta setInterval bat
const ilara = [];
let tenporizadorea = null;

function mugatuta(lana) {
  return new Promise((resolve, reject) => {
    ilara.push({ lana, resolve, reject });
    if (tenporizadorea) return;
    tenporizadorea = setInterval(() => {
      const hurrengoa = ilara.shift();
      if (!hurrengoa) {
        clearInterval(tenporizadorea);
        tenporizadorea = null;
        return;
      }
      hurrengoa.lana().then(hurrengoa.resolve, hurrengoa.reject);
    }, 1000 / ESKAERA_SEGUNDOKO);
  });
}

const itxaron = (ms) => new Promise((r) => setTimeout(r, ms));

async function eskaera(url, saiakerak = 3) {
  const erantzuna = await fetch(url);
  if (erantzuna.status === 429 && saiakerak > 0) {
    await itxaron(2000);
    return eskaera(url, saiakerak - 1);
  }
  if (!erantzuna.ok) throw new Error(`HTTP errorea ${erantzuna.status}: ${url}`);
  return erantzuna;
}

// Deskarga-metodo bakarra: helburua gabe JSON, helburuarekin stream bidez fitxategia
function deskargatu(url, helburua = null) {
  return mugatuta(async () => {
    const erantzuna = await eskaera(new URL(url).href);
    if (!helburua) return erantzuna.json();

    await fsp.mkdir(path.dirname(helburua), { recursive: true });
    await pipeline(Readable.fromWeb(erantzuna.body), fs.createWriteStream(helburua));
    return helburua;
  });
}

function normalizatu(joko) {
  return {
    apiId: String(joko.id),
    izena: joko.title,
    irudia: joko.thumbnail,
    generoa: joko.genre,
    plataforma: joko.platform,
    deskribapena: joko.short_description,
    garatzailea: joko.developer,
    argitaratzailea: joko.publisher,
    argitaratzeData: joko.release_date
  };
}

async function main() {
  console.log('APIa deskargatzen...');
  const items = (await deskargatu(API_URL)).map(normalizatu);
  console.log(`${items.length} joko lortu dira.`);

  let hutsegiteak = 0;

  await Promise.all(
    items.map(async (item) => {
      try {
        const luzapena = path.extname(new URL(item.irudia).pathname) || '.jpg';
        const fitxategia = `${item.apiId}${luzapena}`;
        await deskargatu(item.irudia, path.join(IRUDI_KARPETA, fitxategia));
        item.irudia = `/images/${fitxategia}`;
      } catch (errorea) {
        hutsegiteak++;
        console.error(`Irudia ez da deskargatu (${item.apiId}):`, errorea.message);
      }
    })
  );

  await fsp.mkdir(path.dirname(JSON_BIDEA), { recursive: true });
  await fsp.writeFile(JSON_BIDEA, JSON.stringify(items, null, 2), 'utf-8');
  console.log(`Amaituta. Irudi-akatsak: ${hutsegiteak}`);
}

main().catch((errorea) => {
  console.error('Scraping-ak huts egin du:', errorea);
  process.exit(1);
});