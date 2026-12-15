const express = require('express');
const {
  lortuItemak, lortuItema, sortuItema, ordezkatuItema, aldatuItema, ezabatuItema
} = require('../../controllers/itemsController');
const {
  validateId, validateList, itemSortuArauak, itemAldatuArauak
} = require('../../middleware/validators');
const { adminBeharra } = require('../../middleware/auth');
const { igo, irudiaBeharra } = require('../../middleware/upload');
const router = express.Router();

router.get('/', validateList, lortuItemak);
router.get('/:id', validateId, lortuItema);

router.post('/', adminBeharra, igo, irudiaBeharra, itemSortuArauak, sortuItema);
router.put('/:id', adminBeharra, validateId, igo, irudiaBeharra, itemSortuArauak, ordezkatuItema);
router.patch('/:id', adminBeharra, validateId, igo, itemAldatuArauak, aldatuItema);
router.delete('/:id', adminBeharra, validateId, ezabatuItema);

module.exports = router;