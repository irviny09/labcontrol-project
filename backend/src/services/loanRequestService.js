// Solicitud de préstamo (T5.01)
const prisma = require('../config/prisma');
const { badRequest, conflict, forbidden } = require('../utils/httpError');
const { validarDisponibles } = require('./availabilityService');
const { incluirPrestamo, formatear, cargar } = require('./loanService');
const audit = require('./auditService');

function validarEntrada({ recursoIds, fechaDevolucionEstimada }) {
  if (!Array.isArray(recursoIds) || recursoIds.length === 0) {
    throw badRequest('Debes seleccionar al menos un recurso (recursoIds)');
  }
  const ids = [...new Set(recursoIds.map(Number))];
  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) throw badRequest('recursoIds contiene valores inválidos');

  if (!fechaDevolucionEstimada) throw badRequest('La fecha estimada de devolución es obligatoria');
  const fecha = new Date(fechaDevolucionEstimada);
  if (Number.isNaN(fecha.getTime())) throw badRequest('La fecha estimada de devolución no es válida');
  // RB-07: la devolución no puede ser anterior a la entrega; como la entrega ocurre después de hoy, debe ser futura
  if (fecha <= new Date()) throw badRequest('La fecha estimada de devolución debe ser posterior a la fecha actual (RB-07)');
  return { ids, fecha };
}

async function crear(usuario, datos) {
  const { ids, fecha } = validarEntrada(datos);

  if (usuario.rol === 'ALUMNO') {
    // RB-03: validación en tiempo real de préstamos vencidos (CF-03)
    const vencidos = await prisma.prestamo.count({
      where: { solicitanteId: usuario.id, estado: 'ENTREGADO', fechaDevolucionEstimada: { lt: new Date() } },
    });
    if (vencidos > 0) {
      throw conflict('Tienes préstamos vencidos. Debes devolverlos antes de hacer una nueva solicitud (RB-03)');
    }
    if (!usuario.docenteId) {
      throw badRequest('No tienes un docente asignado que autorice tus solicitudes. Contacta al Administrador');
    }
  }

  // DG-05: las solicitudes de un Docente se autorizan automáticamente si hay disponibilidad
  const autoAutorizado = usuario.rol === 'DOCENTE';

  const prestamo = await prisma.$transaction(async (tx) => {
    await validarDisponibles(tx, ids);
    const creado = await tx.prestamo.create({
      data: {
        solicitanteId: usuario.id,
        fechaDevolucionEstimada: fecha,
        motivo: datos.motivo || null,
        estado: autoAutorizado ? 'AUTORIZADO' : 'PENDIENTE',
        autorizadorId: autoAutorizado ? usuario.id : null,
        fechaAutorizacion: autoAutorizado ? new Date() : null,
        recursos: { create: ids.map((recursoId) => ({ recursoId })) },
      },
      include: incluirPrestamo,
    });
    await audit.registrar(
      {
        usuarioId: usuario.id, accion: 'CREAR_SOLICITUD', entidad: 'Prestamo', entidadId: creado.id,
        detalle: { recursoIds: ids, estado: creado.estado },
      },
      tx,
    );
    return creado;
  });
  return formatear(prestamo);
}

// DG-03: el solicitante puede cancelar su propia solicitud mientras no se haya entregado
async function cancelar(id, usuario) {
  const prestamo = await cargar(id);
  if (prestamo.solicitanteId !== usuario.id) throw forbidden('Solo puedes cancelar tus propias solicitudes');
  if (!['PENDIENTE', 'AUTORIZADO'].includes(prestamo.estado)) {
    throw conflict(`No se puede cancelar una solicitud en estado ${prestamo.estado}`);
  }
  const actualizado = await prisma.prestamo.update({ where: { id }, data: { estado: 'CANCELADO' }, include: incluirPrestamo });
  await audit.registrar({ usuarioId: usuario.id, accion: 'CANCELAR_SOLICITUD', entidad: 'Prestamo', entidadId: id });
  return formatear(actualizado);
}

module.exports = { crear, cancelar };
