const service = require('../services/loanAuthorizationService');
const { parseId } = require('../utils/parse');

exports.authorize = async (req, res) => res.json(await service.autorizar(parseId(req.params.id), req.user));
exports.reject = async (req, res) =>
  res.json(await service.rechazar(parseId(req.params.id), req.user, req.body?.motivoRechazo));
