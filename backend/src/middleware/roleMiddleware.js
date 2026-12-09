const { forbidden, unauthorized } = require('../utils/httpError');

// Uso: authorize('ADMINISTRADOR', 'ENCARGADO')
function authorize(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (!rolesPermitidos.includes(req.user.rol)) {
      return next(forbidden(`Acción permitida solo para: ${rolesPermitidos.join(', ')}`));
    }
    next();
  };
}

module.exports = { authorize };
