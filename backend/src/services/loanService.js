// Consultas de préstamos (T5.02) y utilidades compartidas del módulo de préstamos
const prisma = require('../config/prisma');
const { badRequest, notFound, forbidden } = require('../utils/httpError');

const ESTADOS_PRESTAMO = ['PENDIENTE', 'AUTORIZADO', 'RECHAZADO', 'CANCELADO', 'ENTREGADO', 'DEVUELTO'];

const persona = { select: { id: true, nombre: true, email: true, rol: true } };
const incluirPrestamo = {
  solicitante: { select: { id: true, nombre: true, email: true, rol: true, matricula: true, docenteId: true } },
  autorizador: persona,
  encargadoEntrega: persona,
  encargadoRecepcion: persona,
  recursos: { include: { recurso: { include: { categoria: { select: { id: true, nombre: true } } } } } },
};

// RB-10: un préstamo está vencido si fue entregado y ya pasó su fecha estimada de devolución
function esVencido(prestamo, ahora = new Date()) {
  return prestamo.estado === 'ENTREGADO' && new Date(prestamo.fechaDevolucionEstimada) < ahora;
}

function formatear(prestamo) {
  if (!prestamo) return prestamo;
  const vencido = esVencido(prestamo);
  return {
    ...prestamo,
    vencido,
    estadoMostrado: vencido ? 'VENCIDO' : prestamo.estado,
    recursos: prestamo.recursos?.map((pr) => pr.recurso),
  };
}

// Filtro de visibilidad según el rol (DG-03: cada alumno solo ve lo suyo)
function filtroPorRol(usuario, ambito) {
  switch (usuario.rol) {
    case 'ALUMNO':
      return { solicitanteId: usuario.id };
    case 'DOCENTE':
      if (ambito === 'mios') return { solicitanteId: usuario.id };
      if (ambito === 'alumnos') return { solicitante: { docenteId: usuario.id } };
      return { OR: [{ solicitanteId: usuario.id }, { solicitante: { docenteId: usuario.id } }] };
    case 'ENCARGADO':
    case 'ADMINISTRADOR':
      return {};
    default:
      throw forbidden();
  }
}

async function listar(usuario, { estado, ambito, solicitanteId } = {}) {
  const where = { AND: [filtroPorRol(usuario, ambito)] };
  if (estado) {
    if (estado === 'VENCIDO') {
      where.AND.push({ estado: 'ENTREGADO', fechaDevolucionEstimada: { lt: new Date() } });
    } else if (estado === 'ACTIVO') {
      where.AND.push({ estado: { in: ['AUTORIZADO', 'ENTREGADO'] } });
    } else if (ESTADOS_PRESTAMO.includes(estado)) {
      where.AND.push({ estado });
    } else {
      throw badRequest(`Estado inválido. Valores: ${[...ESTADOS_PRESTAMO, 'VENCIDO', 'ACTIVO'].join(', ')}`);
    }
  }
  if (solicitanteId && ['ENCARGADO', 'ADMINISTRADOR'].includes(usuario.rol)) {
    where.AND.push({ solicitanteId: Number(solicitanteId) });
  }
  const prestamos = await prisma.prestamo.findMany({ where, include: incluirPrestamo, orderBy: { id: 'desc' } });
  return prestamos.map(formatear);
}

async function obtener(id, usuario) {
  const prestamo = await prisma.prestamo.findFirst({
    where: { AND: [{ id }, filtroPorRol(usuario)] },
    include: incluirPrestamo,
  });
  if (!prestamo) throw notFound('Préstamo no encontrado');
  return formatear(prestamo);
}

// Carga un préstamo sin filtro de rol (uso interno de los servicios)
async function cargar(id, db = prisma) {
  const prestamo = await db.prestamo.findUnique({ where: { id }, include: incluirPrestamo });
  if (!prestamo) throw notFound('Préstamo no encontrado');
  return prestamo;
}

module.exports = { listar, obtener, cargar, formatear, esVencido, incluirPrestamo, ESTADOS_PRESTAMO };
