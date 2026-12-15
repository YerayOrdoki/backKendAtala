const crypto = require('crypto');
const Item = require('../models/Item');
const UserItem = require('../models/UserItem');
const { ezabatuIrudia, ezabatuFitxategia } = require('../middleware/upload');

const EREMUAK = ['izena', 'generoa', 'plataforma', 'deskribapena', 'garatzailea', 'argitaratzailea', 'argitaratzeData'];

function escapatuRegex(testua) {
  return testua.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function errorea(res, status, code, message, details) {
  const error = { code, message };
  if (details) error.details = details;
  return res.status(status).json({ success: false, error });
}

function akatsaKudeatu(e, res, next) {
  if (e.name === 'ValidationError') {
    return errorea(res, 400, 'VALIDATION_ERROR', 'Datu baliogabeak',
      Object.values(e.errors).map((x) => x.message));
  }
  return next(e);
}

function gorputzaAtera(body) {
  const datuak = {};
  const jatorria = body || {};
  for (const eremua of EREMUAK) {
    if (jatorria[eremua] === undefined) continue;
    if (eremua === 'argitaratzeData' && jatorria[eremua] === '') continue;
    datuak[eremua] = jatorria[eremua];
  }
  return datuak;
}

async function lortuItemak(req, res, next) {
  const { q, eremua = 'izena', generoa, plataforma, ordena, dir = 'asc', limit, page } = req.query;

  const limitZenbakia = limit ? Number(limit) : undefined;
  const orriZenbakia = page ? Number(page) : 1;

  const iragazkia = {};
  if (q) iragazkia[eremua] = { $regex: escapatuRegex(String(q)), $options: 'i' };
  if (generoa) iragazkia.generoa = { $regex: escapatuRegex(String(generoa)), $options: 'i' };
  if (plataforma) iragazkia.plataforma = { $regex: escapatuRegex(String(plataforma)), $options: 'i' };

  try {
    let kontsulta = Item.find(iragazkia);
    if (ordena) kontsulta = kontsulta.sort({ [ordena]: dir === 'desc' ? -1 : 1 });
    if (limitZenbakia) kontsulta = kontsulta.skip((orriZenbakia - 1) * limitZenbakia).limit(limitZenbakia);

    const [items, guztira] = await Promise.all([kontsulta, Item.countDocuments(iragazkia)]);
    return res.status(200).json({ success: true, data: items, total: guztira, message: 'Bilaketa eginda' });
  } catch (errorea2) {
    next(errorea2);
  }
}

async function lortuItema(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return errorea(res, 404, 'NOT_FOUND', 'Elementua ez da aurkitu');
    return res.status(200).json({ success: true, data: item, message: 'Elementua lortuta' });
  } catch (e) {
    next(e);
  }
}

async function sortuItema(req, res, next) {
  try {
    const item = await Item.create({
      ...gorputzaAtera(req.body),
      apiId: crypto.randomUUID(),
      irudia: '/images/' + req.file.filename
    });
    return res.status(201).json({ success: true, data: item, message: 'Elementua sortuta' });
  } catch (e) {
    ezabatuFitxategia(req.file);
    return akatsaKudeatu(e, res, next);
  }
}

async function ordezkatuItema(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      ezabatuFitxategia(req.file);
      return errorea(res, 404, 'NOT_FOUND', 'Elementua ez da aurkitu');
    }
    const datuak = gorputzaAtera(req.body);
    const irudiZaharra = item.irudia;

    item.izena = datuak.izena;
    item.generoa = datuak.generoa;
    item.plataforma = datuak.plataforma;
    item.deskribapena = datuak.deskribapena || '';
    item.garatzailea = datuak.garatzailea || '';
    item.argitaratzailea = datuak.argitaratzailea || '';
    item.argitaratzeData = datuak.argitaratzeData;
    item.irudia = '/images/' + req.file.filename;

    await item.save();
    ezabatuIrudia(irudiZaharra);
    return res.status(200).json({ success: true, data: item, message: 'Elementua ordezkatuta' });
  } catch (e) {
    ezabatuFitxategia(req.file);
    return akatsaKudeatu(e, res, next);
  }
}

async function aldatuItema(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      ezabatuFitxategia(req.file);
      return errorea(res, 404, 'NOT_FOUND', 'Elementua ez da aurkitu');
    }
    const datuak = gorputzaAtera(req.body);
    if (Object.keys(datuak).length === 0 && !req.file) {
      return errorea(res, 400, 'VALIDATION_ERROR', 'Datu baliogabeak', ['Ez da aldatzeko eremurik bidali']);
    }
    const irudiZaharra = item.irudia;
    item.set(datuak);
    if (req.file) item.irudia = '/images/' + req.file.filename;

    await item.save();
    if (req.file) ezabatuIrudia(irudiZaharra);
    return res.status(200).json({ success: true, data: item, message: 'Elementua eguneratuta' });
  } catch (e) {
    ezabatuFitxategia(req.file);
    return akatsaKudeatu(e, res, next);
  }
}

async function ezabatuItema(req, res, next) {
  try {
    const ezabatua = await Item.findByIdAndDelete(req.params.id);
    if (!ezabatua) return errorea(res, 404, 'NOT_FOUND', 'Elementua ez da aurkitu');

    const bilduma = await UserItem.deleteMany({ item: ezabatua._id });
    ezabatuIrudia(ezabatua.irudia);
    return res.status(200).json({
      success: true,
      data: { id: ezabatua._id, bildumaSarreraEzabatuak: bilduma.deletedCount },
      message: 'Elementua, bere bilduma-sarrerak eta irudia ezabatuta'
    });
  } catch (e) {
    next(e);
  }
}

module.exports = {
  lortuItemak, lortuItema, sortuItema, ordezkatuItema, aldatuItema, ezabatuItema
};