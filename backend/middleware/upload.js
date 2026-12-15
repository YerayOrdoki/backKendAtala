const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const IRUDIEN_KARPETA = path.join(__dirname, '..', 'public', 'images');
const MOTAK = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};
const GEHIENEZKO_TAMAINA = 2 * 1024 * 1024;

function fitxategiIragazkia(req, file, cb) {
  if (MOTAK[file.mimetype]) return cb(null, true);
  const akatsa = new Error('Irudiak JPEG, PNG, WEBP edo GIF motakoak izan behar dira');
  akatsa.balidazioa = akatsa.message;
  cb(akatsa);
}

const limiteak = { fileSize: GEHIENEZKO_TAMAINA, files: 1 };

const diskoan = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, IRUDIEN_KARPETA),
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + MOTAK[file.mimetype])
  }),
  fileFilter: fitxategiIragazkia,
  limits: limiteak
}).single('irudia');

const memorian = multer({
  storage: multer.memoryStorage(),
  fileFilter: fitxategiIragazkia,
  limits: limiteak
}).single('irudia');

function balidazioAkatsa(err) {
  return err instanceof multer.MulterError || Boolean(err.balidazioa);
}

function akatsMezua(err) {
  if (err.code === 'LIMIT_FILE_SIZE') return 'Irudiak gehienez 2 MB izan ditzake';
  if (err.balidazioa) return err.balidazioa;
  return 'Irudi-fitxategi baliogabea';
}

function igo(req, res, next) {
  diskoan(req, res, (err) => {
    if (!err) return next();
    if (!balidazioAkatsa(err)) return next(err);
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Datu baliogabeak', details: [akatsMezua(err)] }
    });
  });
}

function igoMemorian(req, res, next) {
  memorian(req, res, (err) => {
    if (!err) return next();
    if (!balidazioAkatsa(err)) return next(err);
    req.igoAkatsa = akatsMezua(err);
    next();
  });
}

function irudiaBeharra(req, res, next) {
  if (req.file) return next();
  return res.status(400).json({
    success: false,
    error: { code: 'VALIDATION_ERROR', message: 'Datu baliogabeak', details: ['Irudia beharrezkoa da'] }
  });
}

function ezabatuIrudia(url) {
  if (!url || !String(url).startsWith('/images/')) return;
  fs.unlink(path.join(IRUDIEN_KARPETA, path.basename(url)), () => {});
}

function ezabatuFitxategia(file) {
  if (file && file.path) fs.unlink(file.path, () => {});
}

module.exports = { igo, igoMemorian, irudiaBeharra, ezabatuIrudia, ezabatuFitxategia };