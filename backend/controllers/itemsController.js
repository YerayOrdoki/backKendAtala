const mongoose = require('mongoose');
const Item = require('../models/Item');

const EREMU_BILAGARRIAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'deskribapena'];
const ORDENA_EREMUAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'argitaratzeData'];

function escapatuRegex(testua) {
  return testua.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function errorea400(res, xehetasunak) {
  return res.status(400).json({
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Datu baliogabeak', details: xehetasunak }
  });
}

async function lortuItemak(req, res) {
  const { q, eremua = 'izena', generoa, plataforma, ordena, dir = 'asc', limit, page } = req.query;
  const akatsak = [];

  if (!EREMU_BILAGARRIAK.includes(eremua)) akatsak.push('eremua baliogabea');
  if (ordena && !ORDENA_EREMUAK.includes(ordena)) akatsak.push('ordena baliogabea');
  if (!['asc', 'desc'].includes(dir)) akatsak.push('dir asc edo desc izan behar da');

  let limitZenbakia;
  if (limit !== undefined) {
    limitZenbakia = Number(limit);
    if (!Number.isInteger(limitZenbakia) || limitZenbakia < 1) akatsak.push('limit zenbaki oso positiboa izan behar da');
  }

  let orriZenbakia = 1;
  if (page !== undefined) {
    orriZenbakia = Number(page);
    if (!Number.isInteger(orriZenbakia) || orriZenbakia < 1) akatsak.push('page zenbaki oso positiboa izan behar da');
  }

  if (akatsak.length > 0) return errorea400(res, akatsak);

  const iragazkia = {};
  if (q) iragazkia[eremua] = { $regex: escapatuRegex(String(q)), $options: 'i' };
  if (generoa) iragazkia.generoa = String(generoa);
  if (plataforma) iragazkia.plataforma = String(plataforma);

  try {
    let kontsulta = Item.find(iragazkia);
    if (ordena) kontsulta = kontsulta.sort({ [ordena]: dir === 'desc' ? -1 : 1 });
    if (limitZenbakia) kontsulta = kontsulta.skip((orriZenbakia - 1) * limitZenbakia).limit(limitZenbakia);

    const [items, guztira] = await Promise.all([kontsulta, Item.countDocuments(iragazkia)]);
    return res.status(200).json({ success: true, data: items, total: guztira, message: 'Bilaketa eginda' });
  } catch (errorea) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Zerbitzariko errorea' }
    });
  }
}

async function lortuItema(req, res) {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return errorea400(res, ['id baliogabea']);
  }

  try {
    const item = await Item.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Elementua ez da aurkitu' }
      });
    }
    return res.status(200).json({ success: true, data: item, message: 'Elementua lortuta' });
  } catch (errorea) {
    return res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: 'Zerbitzariko errorea' }
    });
  }
}

module.exports = { lortuItemak, lortuItema };