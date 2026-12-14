const express = require('express');
const { lortuItemak, lortuItema } = require('../../controllers/itemsController');

const router = express.Router();

router.get('/', lortuItemak);
router.get('/:id', lortuItema);

module.exports = router;