const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/userController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Todo el módulo de usuarios es exclusivo del Administrador
router.use(authenticate, authorize('ADMINISTRADOR'));
router.get('/', h(ctrl.list));
router.get('/:id', h(ctrl.get));
router.post('/', h(ctrl.create));
router.put('/:id', h(ctrl.update));
router.patch('/:id/activo', h(ctrl.setActive));

module.exports = router;
