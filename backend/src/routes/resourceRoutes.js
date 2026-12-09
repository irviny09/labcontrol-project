const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/resourceController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(authenticate);
router.get('/', h(ctrl.list));
router.get('/:id', h(ctrl.get));
router.post('/', authorize('ADMINISTRADOR'), h(ctrl.create));
router.put('/:id', authorize('ADMINISTRADOR', 'ENCARGADO'), h(ctrl.update));
router.patch('/:id/estado', authorize('ADMINISTRADOR', 'ENCARGADO'), h(ctrl.changeState));

module.exports = router;
