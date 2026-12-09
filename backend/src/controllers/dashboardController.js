const service = require('../services/dashboardService');

exports.summary = async (req, res) => res.json(await service.resumen(req.user));
