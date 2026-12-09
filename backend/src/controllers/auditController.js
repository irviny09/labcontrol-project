const audit = require('../services/auditService');

exports.list = async (req, res) => res.json(await audit.listar(req.query));
