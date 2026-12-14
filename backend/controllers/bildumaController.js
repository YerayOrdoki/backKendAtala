const Item = require('../models/Item');
const UserItem = require('../models/UserItem');

function ezAurkitua(res, mezua) {
  return res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: mezua }
  });
}

function ordenatzekoBalioa(dokumentua, ordena) {
  if (ordena === 'izena') return dokumentua.item.izena.toLowerCase();
  if (ordena === 'rating') return dokumentua.rating || 0;
  return dokumentua.dateSaved.getTime();
}

async function lortuBilduma(req, res, next) {
  const { q, generoa, plataforma, ordena, dir = 'asc' } = req.query;
  try {
    const dokumentuak = await UserItem.find({ user: req.session.userId }).populate('item');
    let emaitza = dokumentuak.filter(d => d.item);

    if (q) {
      const testua = String(q).toLowerCase();
      emaitza = emaitza.filter(d => d.item.izena.toLowerCase().includes(testua));
    }
    if (generoa) {
      const testua = String(generoa).toLowerCase();
      emaitza = emaitza.filter(d => d.item.generoa.toLowerCase().includes(testua));
    }
    if (plataforma) {
      const testua = String(plataforma).toLowerCase();
      emaitza = emaitza.filter(d => d.item.plataforma.toLowerCase().includes(testua));
    }
    if (ordena) {
      const norabidea = dir === 'desc' ? -1 : 1;
      emaitza.sort((a, b) => {
        const x = ordenatzekoBalioa(a, ordena);
        const y = ordenatzekoBalioa(b, ordena);
        if (x < y) return -1 * norabidea;
        if (x > y) return 1 * norabidea;
        return 0;
      });
    }

    return res.status(200).json({ success: true, data: emaitza, total: emaitza.length, message: 'Bilduma lortuta' });
  } catch (errorea) {
    next(errorea);
  }
}

async function gordeBilduman(req, res, next) {
  const { item, rating, comment } = req.body;
  try {
    const katalogokoItema = await Item.findById(item);
    if (!katalogokoItema) return ezAurkitua(res, 'Elementua ez da aurkitu katalogoan');

    const sortua = await UserItem.create({ user: req.session.userId, item, rating, comment });
    await sortua.populate('item');
    return res.status(201).json({ success: true, data: sortua, message: 'Jokoa bilduman gorde da' });
  } catch (errorea) {
    if (errorea.code === 11000) {
      return res.status(409).json({
        success: false,
        error: { code: 'CONFLICT', message: 'Joko hau dagoeneko bilduman dago' }
      });
    }
    next(errorea);
  }
}

async function eguneratuBilduma(req, res, next) {
  const aldaketak = {};
  if (req.body.rating !== undefined) aldaketak.rating = req.body.rating;
  if (req.body.comment !== undefined) aldaketak.comment = req.body.comment;

  if (Object.keys(aldaketak).length === 0) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Datu baliogabeak', details: ['rating edo comment bidali behar da'] }
    });
  }

  try {
    const eguneratua = await UserItem.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId },
      aldaketak,
      { returnDocument: 'after', runValidators: true }
    ).populate('item');

    if (!eguneratua) return ezAurkitua(res, 'Bildumako elementua ez da aurkitu');
    return res.status(200).json({ success: true, data: eguneratua, message: 'Bilduma eguneratuta' });
  } catch (errorea) {
    next(errorea);
  }
}

async function ezabatuBildumatik(req, res, next) {
  try {
    const ezabatua = await UserItem.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
    if (!ezabatua) return ezAurkitua(res, 'Bildumako elementua ez da aurkitu');
    return res.status(200).json({ success: true, data: ezabatua, message: 'Jokoa bildumatik kendu da' });
  } catch (errorea) {
    next(errorea);
  }
}

async function hustuBilduma(req, res, next) {
  try {
    const emaitza = await UserItem.deleteMany({ user: req.session.userId });
    return res.status(200).json({ success: true, data: { ezabatuak: emaitza.deletedCount }, message: 'Bilduma hustu da' });
  } catch (errorea) {
    next(errorea);
  }
}

module.exports = { lortuBilduma, gordeBilduman, eguneratuBilduma, ezabatuBildumatik, hustuBilduma };