const express = require('express');
const { erregistroaErakutsi, loginaErakutsi, erregistratu, saioaHasi, saioaItxi } = require('../controllers/authController');
const { erregistroArauak, loginArauak } = require('../middleware/validators');
const router = express.Router();

router.get('/register', erregistroaErakutsi);
router.post('/register', erregistroArauak, erregistratu);
router.get('/login', loginaErakutsi);
router.post('/login', loginArauak, saioaHasi);
router.post('/logout', saioaItxi);

module.exports = router;