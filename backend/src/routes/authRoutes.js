const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/register', h(ctrl.register));
router.post('/login', h(ctrl.login));
router.get('/me', authenticate, h(ctrl.me));
router.get('/docentes', h(ctrl.docentes));

module.exports = router;
