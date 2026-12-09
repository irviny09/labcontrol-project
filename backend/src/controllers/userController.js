const userService = require('../services/userService');
const { parseId } = require('../utils/parse');
const { badRequest } = require('../utils/httpError');

exports.list = async (req, res) => res.json(await userService.listar(req.query));
exports.get = async (req, res) => res.json(await userService.obtener(parseId(req.params.id)));
exports.create = async (req, res) => res.status(201).json(await userService.crear(req.body || {}, req.user.id));
exports.update = async (req, res) =>
  res.json(await userService.actualizar(parseId(req.params.id), req.body || {}, req.user.id));
exports.setActive = async (req, res) => {
  if (typeof req.body?.activo !== 'boolean') throw badRequest('El campo "activo" debe ser true o false');
  res.json(await userService.cambiarActivo(parseId(req.params.id), req.body.activo, req.user.id));
};
