const service = require('../services/resourceService');
const { parseId } = require('../utils/parse');

exports.list = async (req, res) => res.json(await service.listar(req.query, req.user));
exports.get = async (req, res) => res.json(await service.obtener(parseId(req.params.id)));
exports.create = async (req, res) => res.status(201).json(await service.crear(req.body || {}, req.user.id));
exports.update = async (req, res) => res.json(await service.actualizar(parseId(req.params.id), req.body || {}, req.user));
exports.changeState = async (req, res) =>
  res.json(await service.cambiarEstado(parseId(req.params.id), req.body || {}, req.user));
