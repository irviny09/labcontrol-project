const service = require('../services/deliveryService');
const { parseId } = require('../utils/parse');

exports.deliver = async (req, res) => res.json(await service.entregar(parseId(req.params.id), req.user, req.body || {}));
