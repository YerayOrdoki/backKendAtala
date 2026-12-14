const Item = require('../models/Item');

function escapatuRegex(testua) {
  return testua.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function lortuItemak(req, res, next) {
  const { q, eremua = 'izena', generoa, plataforma, ordena, dir = 'asc', limit, page } = req.query;

  const limitZenbakia = limit ? Number(limit) : undefined;
  const orriZenbakia = page ? Number(page) : 1;

  const iragazkia = {};
  if (q) iragazkia[eremua] = { $regex: escapatuRegex(String(q)), $options: 'i' };
  if (generoa) iragazkia.generoa = { $regex: `^${escapatuRegex(String(generoa))}$`, $options: 'i' };
  if (plataforma) iragazkia.plataforma = { $regex: escapatuRegex(String(plataforma)), $options: 'i' };

  try {
    let kontsulta = Item.find(iragazkia);
    if (ordena) kontsulta = kontsulta.sort({ [ordena]: dir === 'desc' ? -1 : 1 });
    if (limitZenbakia) kontsulta = kontsulta.skip((orriZenbakia - 1) * limitZenbakia).limit(limitZenbakia);

    const [items, guztira] = await Promise.all([kontsulta, Item.countDocuments(iragazkia)]);
    return res.status(200).json({ success: true, data: items, total: guztira, message: 'Bilaketa eginda' });
  } catch (errorea) {
    next(errorea);
  }
}

async function lortuItema(req, res, next) {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Elementua ez da aurkitu' }
      });
    }
    return res.status(200).json({ success: true, data: item, message: 'Elementua lortuta' });
  } catch (errorea) {
    next(errorea);
  }
}

module.exports = { lortuItemak, lortuItema };