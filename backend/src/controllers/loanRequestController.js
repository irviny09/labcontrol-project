const service = require('../services/loanRequestService');
const { parseId } = require('../utils/parse');

exports.create = async (req, res) => res.status(201).json(await service.crear(req.user, req.body || {}));
exports.cancel = async (req, res) => res.json(await service.cancelar(parseId(req.params.id), req.user));
