const express = require('express');
const c = require('../controllers/adminController');
const { igoMemorian } = require('../middleware/upload');
const router = express.Router();

router.get('/', c.hasiera);

router.get('/users', c.erabiltzaileZerrenda);
router.get('/users/new', c.erabiltzaileFormularioBerria);
router.post('/users', c.erabiltzaileaSortu);
router.get('/users/:id', c.erabiltzaileXehetasuna);
router.get('/users/:id/edit', c.erabiltzaileFormularioEdizioa);
router.post('/users/:id/edit', c.erabiltzaileaEguneratu);
router.post('/users/:id/delete', c.erabiltzaileaEzabatu);

router.get('/items', c.itemZerrenda);
router.get('/items/new', c.itemFormularioBerria);
router.post('/items', igoMemorian, c.itemaSortu);
router.get('/items/:id/edit', c.itemFormularioEdizioa);
router.post('/items/:id/edit', igoMemorian, c.itemaEguneratu);
router.post('/items/:id/delete', c.itemaEzabatu);

module.exports = router;