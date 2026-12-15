const express = require('express');
const c = require('../controllers/adminController');
const router = express.Router();

router.get('/', c.hasiera);

router.get('/users', c.erabiltzaileZerrenda);
router.get('/users/new', c.erabiltzaileFormularioBerria);
router.post('/users', c.erabiltzaileaSortu);
router.get('/users/:id', c.erabiltzaileXehetasuna);
router.get('/users/:id/edit', c.erabiltzaileFormularioEdizioa);
router.post('/users/:id/edit', c.erabiltzaileaEguneratu);
router.post('/users/:id/delete', c.erabiltzaileaEzabatu);

module.exports = router;