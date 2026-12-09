// Entrega física por el Encargado (T6.01, RB-05, RB-07, CF-08)
const prisma = require('../config/prisma');
const { conflict } = require('../utils/httpError');
const { validarDisponibles } = require('./availabilityService');
const { incluirPrestamo, formatear, cargar } = require('./loanService');
const audit = require('./auditService');

async function entregar(id, encargado, { notaEntrega } = {}) {
  return prisma.$transaction(async (tx) => {
    const prestamo = await cargar(id, tx);
    if (prestamo.estado !== 'AUTORIZADO') {
      throw conflict(`Solo se pueden entregar préstamos AUTORIZADOS (estado actual: ${prestamo.estado})`);
    }
    const ahora = new Date();
    // RB-07: la fecha estimada de devolución no puede ser anterior a la fecha de entrega
    if (new Date(prestamo.fechaDevolucionEstimada) < ahora) {
      throw conflict('La fecha estimada de devolución ya pasó; el solicitante debe crear una nueva solicitud (RB-07)');
    }
    const recursoIds = prestamo.recursos.map((r) => r.recursoId);
    await validarDisponibles(tx, recursoIds, prestamo.id);

    await tx.recurso.updateMany({ where: { id: { in: recursoIds } }, data: { estado: 'PRESTADO' } });
    const actualizado = await tx.prestamo.update({
      where: { id },
      data: { estado: 'ENTREGADO', fechaEntrega: ahora, encargadoEntregaId: encargado.id, notaEntrega: notaEntrega || null },
      include: incluirPrestamo,
    });
    await audit.registrar(
      { usuarioId: encargado.id, accion: 'REGISTRAR_ENTREGA', entidad: 'Prestamo', entidadId: id, detalle: { recursoIds } },
      tx,
    );
    return formatear(actualizado);
  });
}

module.exports = { entregar };
