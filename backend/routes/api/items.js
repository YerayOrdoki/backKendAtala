const express = require('express');
const { lortuItemak, lortuItema } = require('../../controllers/itemsController');
const { validateId, validateList } = require('../../middleware/validators');
const router = express.Router();

router.get('/', validateList, lortuItemak);
router.get('/:id', validateId, lortuItema);

module.exports = router;