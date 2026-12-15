const express = require('express');
const {
  lortuErabiltzaileak, lortuErabiltzailea, sortuErabiltzailea,
  eguneratuErabiltzailea, ezabatuErabiltzailea
} = require('../../controllers/usersController');
const {
  validateId, erabiltzaileSortuArauak, erabiltzaileAldatuArauak
} = require('../../middleware/validators');
const router = express.Router();

router.get('/', lortuErabiltzaileak);
router.post('/', erabiltzaileSortuArauak, sortuErabiltzailea);
router.get('/:id', validateId, lortuErabiltzailea);
router.put('/:id', validateId, erabiltzaileAldatuArauak, eguneratuErabiltzailea);
router.delete('/:id', validateId, ezabatuErabiltzailea);

module.exports = router;