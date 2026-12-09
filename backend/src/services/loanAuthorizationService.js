// Autorización / rechazo de solicitudes por el Docente (T5.01, RB-02, CF-01, CF-08)
const prisma = require('../config/prisma');
const { conflict, forbidden } = require('../utils/httpError');
const { validarDisponibles } = require('./availabilityService');
const { incluirPrestamo, formatear, cargar } = require('./loanService');
const audit = require('./auditService');

async function validarDocenteDelAlumno(prestamo, docente) {
  if (prestamo.solicitante.docenteId !== docente.id) {
    throw forbidden('Solo el docente asignado al alumno puede resolver esta solicitud');
  }
  if (prestamo.estado !== 'PENDIENTE') {
    throw conflict(`La solicitud ya fue resuelta (estado ${prestamo.estado})`);
  }
}

async function autorizar(id, docente) {
  return prisma.$transaction(async (tx) => {
    const prestamo = await cargar(id, tx);
    await validarDocenteDelAlumno(prestamo, docente);
    // CF-08: se revalida la disponibilidad al autorizar
    await validarDisponibles(tx, prestamo.recursos.map((r) => r.recursoId), prestamo.id);
    const actualizado = await tx.prestamo.update({
      where: { id },
      data: { estado: 'AUTORIZADO', autorizadorId: docente.id, fechaAutorizacion: new Date() },
      include: incluirPrestamo,
    });
    await audit.registrar({ usuarioId: docente.id, accion: 'AUTORIZAR_SOLICITUD', entidad: 'Prestamo', entidadId: id }, tx);
    return formatear(actualizado);
  });
}

async function rechazar(id, docente, motivoRechazo) {
  const prestamo = await cargar(id);
  await validarDocenteDelAlumno(prestamo, docente);
  const actualizado = await prisma.prestamo.update({
    where: { id },
    data: { estado: 'RECHAZADO', autorizadorId: docente.id, fechaAutorizacion: new Date(), motivoRechazo: motivoRechazo || null },
    include: incluirPrestamo,
  });
  await audit.registrar({
    usuarioId: docente.id, accion: 'RECHAZAR_SOLICITUD', entidad: 'Prestamo', entidadId: id, detalle: { motivoRechazo },
  });
  return formatear(actualizado);
}

module.exports = { autorizar, rechazar };
