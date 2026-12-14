const express = require('express');
const {
  lortuBilduma, gordeBilduman, eguneratuBilduma, ezabatuBildumatik, hustuBilduma
} = require('../../controllers/bildumaController');
const {
  validateId, validateBildumaList, validateBildumaSortu, validateBildumaAldatu
} = require('../../middleware/validators');
const router = express.Router();

router.get('/', validateBildumaList, lortuBilduma);
router.post('/', validateBildumaSortu, gordeBilduman);
router.patch('/:id', validateId, validateBildumaAldatu, eguneratuBilduma);
router.delete('/:id', validateId, ezabatuBildumatik);
router.delete('/', hustuBilduma);

module.exports = router;