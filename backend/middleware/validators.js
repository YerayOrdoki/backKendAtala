const { param, query, validationResult } = require('express-validator');

const EREMU_BILAGARRIAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'deskribapena'];
const ORDENA_EREMUAK = ['izena', 'generoa', 'plataforma', 'garatzailea', 'argitaratzailea', 'argitaratzeData'];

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

module.exports = { validateId, validateList };