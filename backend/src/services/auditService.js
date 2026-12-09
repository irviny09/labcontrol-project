const prisma = require('../config/prisma');

// Registra una acción crítica en el log de auditoría (T6.02).
// "db" permite usarlo dentro de una transacción.
async function registrar({ usuarioId, accion, entidad, entidadId, detalle }, db = prisma) {
  return db.auditoria.create({
    data: {
      usuarioId: usuarioId ?? null,
      accion,
      entidad,
      entidadId: entidadId ?? null,
      detalle: detalle ? (typeof detalle === 'string' ? detalle : JSON.stringify(detalle)) : null,
    },
  });
}

async function listar({ entidad, accion, usuarioId, desde, hasta, limite = 100 }) {
  const where = {};
  if (entidad) where.entidad = entidad;
  if (accion) where.accion = accion;
  if (usuarioId) where.usuarioId = Number(usuarioId);
  if (desde || hasta) {
    where.fecha = {};
    if (desde) where.fecha.gte = new Date(desde);
    if (hasta) where.fecha.lte = new Date(hasta);
  }
  return prisma.auditoria.findMany({
    where,
    orderBy: { fecha: 'desc' },
    take: Math.min(Number(limite) || 100, 500),
    include: { usuario: { select: { id: true, nombre: true, rol: true } } },
  });
}

module.exports = { registrar, listar };
