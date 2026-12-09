const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/auditController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', authenticate, authorize('ADMINISTRADOR'), h(ctrl.list));

module.exports = router;
