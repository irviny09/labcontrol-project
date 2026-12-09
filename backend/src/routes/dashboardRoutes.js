const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, h(ctrl.summary));

module.exports = router;
