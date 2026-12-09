const service = require('../services/loanService');
const { parseId } = require('../utils/parse');

exports.list = async (req, res) => res.json(await service.listar(req.user, req.query));
exports.get = async (req, res) => res.json(await service.obtener(parseId(req.params.id), req.user));
