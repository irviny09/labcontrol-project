// Validación de disponibilidad de recursos (RB-01, RB-04, RB-08 y CF-08)
const { conflict, badRequest } = require('../utils/httpError');
const { PRESTAMO_ACTIVO } = require('./resourceService');

/**
 * Verifica que todos los recursos existan, estén DISPONIBLES y no tengan otro préstamo activo.
 * @param db cliente de Prisma o transacción
 * @param recursoIds ids a validar
 * @param excluirPrestamoId préstamo que se está procesando (no cuenta como conflicto consigo mismo)
 */
async function validarDisponibles(db, recursoIds, excluirPrestamoId = null) {
  const recursos = await db.recurso.findMany({ where: { id: { in: recursoIds } } });
  if (recursos.length !== recursoIds.length) {
    const encontrados = recursos.map((r) => r.id);
    throw badRequest('Algunos recursos no existen', { inexistentes: recursoIds.filter((id) => !encontrados.includes(id)) });
  }

  const noDisponibles = recursos.filter((r) => r.estado !== 'DISPONIBLE');
  if (noDisponibles.length) {
    throw conflict('Hay recursos que no están disponibles (RB-01 / RB-04)', {
      recursos: noDisponibles.map((r) => ({ id: r.id, codigo: r.codigo, estado: r.estado })),
    });
  }

  const ocupados = await db.prestamoRecurso.findMany({
    where: {
      recursoId: { in: recursoIds },
      prestamo: { estado: { in: PRESTAMO_ACTIVO }, ...(excluirPrestamoId ? { id: { not: excluirPrestamoId } } : {}) },
    },
    include: { recurso: { select: { id: true, codigo: true } } },
  });
  if (ocupados.length) {
    throw conflict('Hay recursos que ya tienen un préstamo activo (RB-08)', {
      recursos: ocupados.map((o) => ({ id: o.recurso.id, codigo: o.recurso.codigo, prestamoId: o.prestamoId })),
    });
  }
  return recursos;
}

module.exports = { validarDisponibles };
