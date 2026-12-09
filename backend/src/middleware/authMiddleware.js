const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { JWT_SECRET } = require('../config/env');
const { unauthorized } = require('../utils/httpError');

// Verifica el token JWT del header Authorization: Bearer <token>
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [tipo, token] = header.split(' ');
    if (tipo !== 'Bearer' || !token) throw unauthorized('Token no proporcionado');

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      throw unauthorized('Token inválido o expirado');
    }

    // Se consulta el usuario para respetar cambios de rol o desactivación
    const usuario = await prisma.usuario.findUnique({
      where: { id: payload.sub },
      select: { id: true, nombre: true, email: true, rol: true, activo: true, docenteId: true },
    });
    if (!usuario || !usuario.activo) throw unauthorized('Usuario inexistente o desactivado');

    req.user = usuario;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { authenticate };
