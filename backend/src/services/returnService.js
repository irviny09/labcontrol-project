// Recepción / devolución por el Encargado (T6.01, RB-05, RB-06)
const prisma = require('../config/prisma');
const { badRequest, conflict } = require('../utils/httpError');
const { incluirPrestamo, formatear, cargar, esVencido } = require('./loanService');
const audit = require('./auditService');

const ESTADOS_RECEPCION = ['DISPONIBLE', 'DANADO', 'MANTENIMIENTO'];

/**
 * Body:
 *  - estadoRecurso: estado para todos los recursos (por defecto DISPONIBLE)
 *  - recursos: [{ recursoId, estado }] para indicar un estado distinto por recurso (opcional)
 *  - notaCondicion: observaciones sobre la condición del equipo
 */
async function recibir(id, encargado, { estadoRecurso = 'DISPONIBLE', recursos = [], notaCondicion } = {}) {
  if (!ESTADOS_RECEPCION.includes(estadoRecurso)) {
    throw badRequest(`estadoRecurso inválido. Valores: ${ESTADOS_RECEPCION.join(', ')}`);
  }
  for (const r of recursos) {
    if (!ESTADOS_RECEPCION.includes(r.estado)) throw badRequest(`Estado inválido para el recurso ${r.recursoId}`);
  }

  return prisma.$transaction(async (tx) => {
    const prestamo = await cargar(id, tx);
    if (prestamo.estado !== 'ENTREGADO') {
      throw conflict(`Solo se pueden recibir préstamos ENTREGADOS (estado actual: ${prestamo.estado})`);
    }
    const idsPrestamo = prestamo.recursos.map((r) => r.recursoId);
    const ajenos = recursos.filter((r) => !idsPrestamo.includes(Number(r.recursoId)));
    if (ajenos.length) throw badRequest('Hay recursos que no pertenecen a este préstamo');

    const estados = {};
    for (const rid of idsPrestamo) {
      const especifico = recursos.find((r) => Number(r.recursoId) === rid);
      estados[rid] = especifico ? especifico.estado : estadoRecurso;
      await tx.recurso.update({ where: { id: rid }, data: { estado: estados[rid] } });
    }
    const conDano = Object.values(estados).some((e) => e !== 'DISPONIBLE');
    if (conDano && !notaCondicion) {
      throw badRequest('Describe la condición del equipo (notaCondicion) cuando se recibe dañado o para mantenimiento');
    }

    const actualizado = await tx.prestamo.update({
      where: { id },
      data: {
        estado: 'DEVUELTO', fechaDevolucion: new Date(), encargadoRecepcionId: encargado.id,
        notaCondicion: notaCondicion || null,
      },
      include: incluirPrestamo,
    });
    await audit.registrar(
      {
        usuarioId: encargado.id, accion: 'REGISTRAR_DEVOLUCION', entidad: 'Prestamo', entidadId: id,
        detalle: { estados, notaCondicion, devueltoConRetraso: esVencido(prestamo) },
      },
      tx,
    );
    return formatear(actualizado);
  });
}

module.exports = { recibir, ESTADOS_RECEPCION };
