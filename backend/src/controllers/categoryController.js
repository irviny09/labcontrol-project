const service = require('../services/categoryService');
const { parseId } = require('../utils/parse');

exports.list = async (req, res) => res.json(await service.listar());
exports.create = async (req, res) => res.status(201).json(await service.crear(req.body || {}, req.user.id));
exports.update = async (req, res) => res.json(await service.actualizar(parseId(req.params.id), req.body || {}, req.user.id));
exports.remove = async (req, res) => {
  await service.eliminar(parseId(req.params.id), req.user.id);
  res.status(204).end();
};
