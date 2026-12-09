const service = require('../services/returnService');
const { parseId } = require('../utils/parse');

exports.receive = async (req, res) => res.json(await service.recibir(parseId(req.params.id), req.user, req.body || {}));
