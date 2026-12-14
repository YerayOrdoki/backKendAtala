const express = require('express');
const {
  erregistroaErakutsi, loginaErakutsi, erregistratu, saioaHasi, saioaItxi,
  profilaErakutsi, profilaGorde
} = require('../controllers/authController');
const { erregistroArauak, loginArauak, profilaArauak } = require('../middleware/validators');
const { orriaBabestu } = require('../middleware/auth');
const router = express.Router();

router.get('/register', erregistroaErakutsi);
router.post('/register', erregistroArauak, erregistratu);
router.get('/login', loginaErakutsi);
router.post('/login', loginArauak, saioaHasi);
router.post('/logout', saioaItxi);
router.get('/profila', orriaBabestu, profilaErakutsi);
router.post('/profila', orriaBabestu, profilaArauak, profilaGorde);

module.exports = router;