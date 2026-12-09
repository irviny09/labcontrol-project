const authService = require('../services/authService');

exports.register = async (req, res) => {
  const usuario = await authService.registrar(req.body || {});
  res.status(201).json({ mensaje: 'Usuario registrado correctamente', usuario });
};

exports.login = async (req, res) => {
  const resultado = await authService.login(req.body || {});
  res.json(resultado);
};

exports.me = async (req, res) => {
  res.json(await authService.perfil(req.user.id));
};

exports.docentes = async (req, res) => {
  res.json(await authService.docentesActivos());
};
