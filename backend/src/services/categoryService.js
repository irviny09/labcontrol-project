const prisma = require('../config/prisma');
const { badRequest, notFound, conflict } = require('../utils/httpError');
const audit = require('./auditService');

const listar = () =>
  prisma.categoria.findMany({ orderBy: { nombre: 'asc' }, include: { _count: { select: { recursos: true } } } });

async function crear({ nombre, descripcion }, adminId) {
  if (!nombre || !String(nombre).trim()) throw badRequest('El nombre de la categoría es obligatorio');
  const categoria = await prisma.categoria.create({ data: { nombre: String(nombre).trim(), descripcion: descripcion || null } });
  await audit.registrar({ usuarioId: adminId, accion: 'CREAR_CATEGORIA', entidad: 'Categoria', entidadId: categoria.id });
  return categoria;
}

async function actualizar(id, { nombre, descripcion }, adminId) {
  if (!(await prisma.categoria.findUnique({ where: { id } }))) throw notFound('Categoría no encontrada');
  const data = {};
  if (nombre !== undefined) {
    if (!String(nombre).trim()) throw badRequest('El nombre no puede estar vacío');
    data.nombre = String(nombre).trim();
  }
  if (descripcion !== undefined) data.descripcion = descripcion || null;
  const categoria = await prisma.categoria.update({ where: { id }, data });
  await audit.registrar({ usuarioId: adminId, accion: 'EDITAR_CATEGORIA', entidad: 'Categoria', entidadId: id });
  return categoria;
}

async function eliminar(id, adminId) {
  const categoria = await prisma.categoria.findUnique({ where: { id }, include: { _count: { select: { recursos: true } } } });
  if (!categoria) throw notFound('Categoría no encontrada');
  if (categoria._count.recursos > 0) throw conflict('No se puede eliminar: la categoría tiene recursos asociados');
  await prisma.categoria.delete({ where: { id } });
  await audit.registrar({ usuarioId: adminId, accion: 'ELIMINAR_CATEGORIA', entidad: 'Categoria', entidadId: id });
}

module.exports = { listar, crear, actualizar, eliminar };
