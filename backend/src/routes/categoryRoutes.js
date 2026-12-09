const router = require('express').Router();
const h = require('../utils/asyncHandler');
const ctrl = require('../controllers/categoryController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(authenticate);
router.get('/', h(ctrl.list));
router.post('/', authorize('ADMINISTRADOR'), h(ctrl.create));
router.put('/:id', authorize('ADMINISTRADOR'), h(ctrl.update));
router.delete('/:id', authorize('ADMINISTRADOR'), h(ctrl.remove));

module.exports = router;
