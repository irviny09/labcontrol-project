const router = require('express').Router();
const h = require('../utils/asyncHandler');
const { authenticate } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const loans = require('../controllers/loanController');
const requests = require('../controllers/loanRequestController');
const authz = require('../controllers/loanAuthorizationController');
const delivery = require('../controllers/deliveryController');
const returns = require('../controllers/returnController');

router.use(authenticate);

// Consultas (filtradas por rol en el servicio)
router.get('/', h(loans.list));
router.get('/:id', h(loans.get));

// Solicitud y cancelación (Alumno o Docente)
router.post('/', authorize('ALUMNO', 'DOCENTE'), h(requests.create));
router.patch('/:id/cancelar', authorize('ALUMNO', 'DOCENTE'), h(requests.cancel));

// Autorización (solo Docente; el Administrador NO autoriza — CF-01)
router.patch('/:id/autorizar', authorize('DOCENTE'), h(authz.authorize));
router.patch('/:id/rechazar', authorize('DOCENTE'), h(authz.reject));

// Entrega y devolución (solo Encargado — RB-05)
router.patch('/:id/entregar', authorize('ENCARGADO'), h(delivery.deliver));
router.patch('/:id/devolver', authorize('ENCARGADO'), h(returns.receive));

module.exports = router;
