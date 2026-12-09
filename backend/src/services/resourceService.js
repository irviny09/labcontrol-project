const prisma = require('../config/prisma');
const { badRequest, notFound, forbidden, conflict } = require('../utils/httpError');
const audit = require('./auditService');

const ESTADOS = ['DISPONIBLE', 'PRESTADO', 'DANADO', 'MANTENIMIENTO', 'BAJA'];
// Estados de préstamo que "ocupan" un recurso (RB-08)
const PRESTAMO_ACTIVO = ['AUTORIZADO', 'ENTREGADO'];

const incluir = { categoria: { select: { id: true, nombre: true } } };

/**
 * Lista recursos con filtros (T4.01).
 * - disponibles=true: solo recursos que se pueden solicitar (RB-01, RB-04, RB-08).
 * - Los recursos dados de baja solo se muestran al Administrador o si se filtra por estado=BAJA.
 */
async function listar(filtros, usuario) {
  const { categoriaId, estado, ubicacion, q, disponibles } = filtros;
  const where = {};
  if (categoriaId) where.categoriaId = Number(categoriaId);
  if (estado) {
    if (!ESTADOS.includes(estado)) throw badRequest(`Estado inválido. Valores: ${ESTADOS.join(', ')}`);
    where.estado = estado;
  } else if (usuario.rol !== 'ADMINISTRADOR') {
    where.estado = { not: 'BAJA' };
  }
  if (ubicacion) where.ubicacion = { contains: ubicacion };
  if (q) where.OR = [{ nombre: { contains: q } }, { codigo: { contains: q } }, { numeroSerie: { contains: q } }];
  if (disponibles === 'true') {
    where.estado = 'DISPONIBLE';
    where.prestamos = { none: { prestamo: { estado: { in: PRESTAMO_ACTIVO } } } };
  }
  return prisma.recurso.findMany({ where, include: incluir, orderBy: { codigo: 'asc' } });
}

async function obtener(id) {
  const recurso = await prisma.recurso.findUnique({
    where: { id },
    include: {
      ...incluir,
      prestamos: {
        include: { prestamo: { select: { id: true, estado: true, fechaSolicitud: true, fechaDevolucion: true, solicitante: { select: { nombre: true } } } } },
        orderBy: { prestamoId: 'desc' },
        take: 20,
      },
    },
  });
  if (!recurso) throw notFound('Recurso no encontrado');
  return recurso;
}

async function crear(datos, adminId) {
  const { codigo, nombre, descripcion, numeroSerie, ubicacion, notas, categoriaId } = datos;
  const faltantes = ['codigo', 'nombre', 'ubicacion', 'categoriaId'].filter((c) => !datos[c]);
  if (faltantes.length) throw badRequest('Faltan campos obligatorios', { faltantes });
  if (!(await prisma.categoria.findUnique({ where: { id: Number(categoriaId) } }))) throw badRequest('La categoría no existe');

  const recurso = await prisma.recurso.create({
    data: {
      codigo: String(codigo).trim(), nombre: String(nombre).trim(), descripcion: descripcion || null,
      numeroSerie: numeroSerie || null, ubicacion: String(ubicacion).trim(), notas: notas || null,
      categoriaId: Number(categoriaId), estado: 'DISPONIBLE',
    },
    include: incluir,
  });
  await audit.registrar({ usuarioId: adminId, accion: 'CREAR_RECURSO', entidad: 'Recurso', entidadId: recurso.id, detalle: { codigo: recurso.codigo } });
  return recurso;
}

// CF-07: el Encargado solo edita ubicación y notas; el Administrador edita todo (excepto el estado, que tiene su propio endpoint)
const CAMPOS_ADMIN = ['codigo', 'nombre', 'descripcion', 'numeroSerie', 'ubicacion', 'notas', 'categoriaId'];
const CAMPOS_ENCARGADO = ['ubicacion', 'notas'];

async function actualizar(id, datos, usuario) {
  await obtener(id);
  const permitidos = usuario.rol === 'ADMINISTRADOR' ? CAMPOS_ADMIN : CAMPOS_ENCARGADO;
  const enviados = Object.keys(datos).filter((k) => datos[k] !== undefined);
  if (enviados.includes('estado')) throw badRequest('Para cambiar el estado usa PATCH /api/recursos/:id/estado');
  const noPermitidos = enviados.filter((k) => !permitidos.includes(k));
  if (noPermitidos.length) throw forbidden(`Tu rol no puede modificar los campos: ${noPermitidos.join(', ')}`);

  const data = {};
  for (const campo of enviados) data[campo] = campo === 'categoriaId' ? Number(datos[campo]) : datos[campo];
  if (data.categoriaId && !(await prisma.categoria.findUnique({ where: { id: data.categoriaId } }))) {
    throw badRequest('La categoría no existe');
  }
  const recurso = await prisma.recurso.update({ where: { id }, data, include: incluir });
  await audit.registrar({ usuarioId: usuario.id, accion: 'EDITAR_RECURSO', entidad: 'Recurso', entidadId: id, detalle: { campos: enviados } });
  return recurso;
}

/**
 * Cambio manual de estado (RB-06, RB-09):
 * - Encargado: solo puede marcar como DANADO o MANTENIMIENTO.
 * - Administrador: DISPONIBLE, DANADO, MANTENIMIENTO o BAJA (único que reactiva o da de baja).
 * - PRESTADO solo se asigna al registrar una entrega; un recurso prestado se libera registrando su devolución.
 */
async function cambiarEstado(id, { estado, nota }, usuario) {
  if (!ESTADOS.includes(estado)) throw badRequest(`Estado inválido. Valores: ${ESTADOS.join(', ')}`);
  const recurso = await obtener(id);

  if (estado === 'PRESTADO') throw badRequest('El estado PRESTADO solo se asigna al registrar una entrega');
  if (recurso.estado === 'PRESTADO') throw conflict('El recurso está prestado; primero registra su devolución');
  if (recurso.estado === estado) throw badRequest(`El recurso ya está en estado ${estado}`);

  if (usuario.rol === 'ENCARGADO' && !['DANADO', 'MANTENIMIENTO'].includes(estado)) {
    throw forbidden('El Encargado solo puede marcar recursos como DANADO o MANTENIMIENTO (RB-06)');
  }
  if (usuario.rol === 'ENCARGADO' && recurso.estado === 'BAJA') {
    throw forbidden('Solo el Administrador puede modificar un recurso dado de baja (RB-09)');
  }

  const actualizado = await prisma.recurso.update({
    where: { id },
    data: { estado, ...(nota ? { notas: nota } : {}) },
    include: incluir,
  });
  await audit.registrar({
    usuarioId: usuario.id, accion: 'CAMBIAR_ESTADO_RECURSO', entidad: 'Recurso', entidadId: id,
    detalle: { de: recurso.estado, a: estado, nota },
  });
  return actualizado;
}

module.exports = { listar, obtener, crear, actualizar, cambiarEstado, ESTADOS, PRESTAMO_ACTIVO };
