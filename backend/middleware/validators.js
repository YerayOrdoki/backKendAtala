const fs = require('fs');
const { body, param, query, validationResult } = require('express-validator');

const EREMU_BILAGARRIAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'deskribapena'];
const ORDENA_EREMUAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'argitaratzeData'];
const BILDUMA_ORDENA = ['izena', 'rating', 'dateSaved'];

function emaitzaKudeatu(req, res, next) {
  const akatsak = validationResult(req);
  if (!akatsak.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Datu baliogabeak',
        details: akatsak.array().map(a => a.msg)
      }
    });
  }
  next();
}

const validateId = [
  param('id').isMongoId().withMessage('id baliogabea'),
  emaitzaKudeatu
];

const validateList = [
  query('eremua').optional().isIn(EREMU_BILAGARRIAK).withMessage('eremua baliogabea'),
  query('ordena').optional().isIn(ORDENA_EREMUAK).withMessage('ordena baliogabea'),
  query('dir').optional().isIn(['asc', 'desc']).withMessage('dir asc edo desc izan behar da'),
  query('limit').optional().isInt({ min: 1 }).withMessage('limit zenbaki oso positiboa izan behar da'),
  query('page').optional().isInt({ min: 1 }).withMessage('page zenbaki oso positiboa izan behar da'),
  emaitzaKudeatu
];

const validateBildumaList = [
  query('ordena').optional().isIn(BILDUMA_ORDENA).withMessage('ordena baliogabea'),
  query('dir').optional().isIn(['asc', 'desc']).withMessage('dir asc edo desc izan behar da'),
  emaitzaKudeatu
];

const validateBildumaSortu = [
  body('item').isMongoId().withMessage('item id baliogabea'),
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('rating 1 eta 5 artean izan behar da'),
  body('comment').optional().isString().isLength({ max: 500 }).withMessage('iruzkina gehienez 500 karaktere'),
  emaitzaKudeatu
];

const validateBildumaAldatu = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('rating 1 eta 5 artean izan behar da'),
  body('comment').optional().isString().isLength({ max: 500 }).withMessage('iruzkina gehienez 500 karaktere'),
  emaitzaKudeatu
];

const erregistroArauak = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Izenak 2 eta 50 karaktere artean izan behar ditu'),
  body('lastName').trim().isLength({ min: 2, max: 80 }).withMessage('Abizenak 2 eta 80 karaktere artean izan behar ditu'),
  body('email').trim().isEmail().withMessage('Email baliogabea').normalizeEmail(),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Pasahitzak 8 eta 72 karaktere artean izan behar ditu')
];

const loginArauak = [
  body('email').trim().isEmail().withMessage('Email baliogabea').normalizeEmail(),
  body('password').notEmpty().withMessage('Pasahitza beharrezkoa da')
];

const datuakAukeratuta = body('mota').equals('datuak');
const pasahitzaAukeratuta = body('mota').equals('pasahitza');

const profilaArauak = [
  body('name').if(datuakAukeratuta).trim()
    .isLength({ min: 2, max: 50 }).withMessage('Izenak 2 eta 50 karaktere artean izan behar ditu'),
  body('lastName').if(datuakAukeratuta).trim()
    .isLength({ min: 2, max: 80 }).withMessage('Abizenak 2 eta 80 karaktere artean izan behar ditu'),
  body('email').if(datuakAukeratuta).trim()
    .isEmail().withMessage('Email baliogabea').normalizeEmail(),
  body('gaurkoPasahitza').if(pasahitzaAukeratuta)
    .notEmpty().withMessage('Uneko pasahitza beharrezkoa da'),
  body('pasahitzBerria').if(pasahitzaAukeratuta)
    .isLength({ min: 8, max: 72 }).withMessage('Pasahitz berriak 8 eta 72 karaktere artean izan behar ditu'),
  body('pasahitzBerriaBerretsi').if(pasahitzaAukeratuta)
    .custom((balioa, { req }) => balioa === req.body.pasahitzBerria)
    .withMessage('Pasahitz berriak ez datoz bat')
];

function formularioAkatsak(req) {
  const emaitza = validationResult(req);
  return emaitza.isEmpty() ? [] : emaitza.array().map(a => a.msg);
}

const erabiltzaileSortuArauak = [
  ...erregistroArauak,
  body('role').optional().isIn(['user', 'admin']).withMessage('Rol baliogabea'),
  emaitzaKudeatu
];

const erabiltzaileAldatuArauak = [
  body('name').optional().trim()
    .isLength({ min: 2, max: 50 }).withMessage('Izenak 2 eta 50 karaktere artean izan behar ditu'),
  body('lastName').optional().trim()
    .isLength({ min: 2, max: 80 }).withMessage('Abizenak 2 eta 80 karaktere artean izan behar ditu'),
  body('email').optional().trim()
    .isEmail().withMessage('Email baliogabea').normalizeEmail(),
  body('password').optional()
    .isLength({ min: 8, max: 72 }).withMessage('Pasahitzak 8 eta 72 karaktere artean izan behar ditu'),
  body('role').optional().isIn(['user', 'admin']).withMessage('Rol baliogabea'),
  emaitzaKudeatu
];

const PLATAFORMAK = ['PC (Windows)', 'Web Browser', 'PC (Windows), Web Browser'];

function itemEmaitzaKudeatu(req, res, next) {
  const akatsak = validationResult(req);
  if (akatsak.isEmpty()) return next();
  if (req.file && req.file.path) fs.unlink(req.file.path, () => {});
  return res.status(400).json({
    success: false,
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Datu baliogabeak',
      details: akatsak.array().map((a) => a.msg)
    }
  });
}

const itemSortuArauak = [
  body('izena').trim().isLength({ min: 1, max: 200 }).withMessage('Izenak 1 eta 200 karaktere artean izan behar ditu'),
  body('generoa').trim().isLength({ min: 1, max: 100 }).withMessage('Generoak 1 eta 100 karaktere artean izan behar ditu'),
  body('plataforma').isIn(PLATAFORMAK).withMessage('Plataforma baliogabea'),
  body('deskribapena').optional().trim().isLength({ max: 1000 }).withMessage('Deskribapenak gehienez 1000 karaktere'),
  body('garatzailea').optional().trim().isLength({ max: 200 }).withMessage('Garatzaileak gehienez 200 karaktere'),
  body('argitaratzailea').optional().trim().isLength({ max: 200 }).withMessage('Argitaratzaileak gehienez 200 karaktere'),
  body('argitaratzeData').optional({ values: 'falsy' }).isISO8601().withMessage('Data baliogabea'),
  itemEmaitzaKudeatu
];

const itemAldatuArauak = [
  body('izena').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Izenak 1 eta 200 karaktere artean izan behar ditu'),
  body('generoa').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Generoak 1 eta 100 karaktere artean izan behar ditu'),
  body('plataforma').optional().isIn(PLATAFORMAK).withMessage('Plataforma baliogabea'),
  body('deskribapena').optional().trim().isLength({ max: 1000 }).withMessage('Deskribapenak gehienez 1000 karaktere'),
  body('garatzailea').optional().trim().isLength({ max: 200 }).withMessage('Garatzaileak gehienez 200 karaktere'),
  body('argitaratzailea').optional().trim().isLength({ max: 200 }).withMessage('Argitaratzaileak gehienez 200 karaktere'),
  body('argitaratzeData').optional({ values: 'falsy' }).isISO8601().withMessage('Data baliogabea'),
  itemEmaitzaKudeatu
];

module.exports = {
  validateId, validateList,
  validateBildumaList, validateBildumaSortu, validateBildumaAldatu,
  erregistroArauak, loginArauak, profilaArauak, formularioAkatsak,
  erabiltzaileSortuArauak, erabiltzaileAldatuArauak, itemSortuArauak, itemAldatuArauak
};