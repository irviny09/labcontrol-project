const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { badRequest, notFound, conflict } = require('../utils/httpError');
const { EMAIL_RE } = require('../utils/parse');
const { usuarioPublico } = require('./authService');
const audit = require('./auditService');

const ROLES = ['ALUMNO', 'DOCENTE', 'ENCARGADO', 'ADMINISTRADOR'];

async function validarDocente(docenteId) {
  if (docenteId === null || docenteId === undefined || docenteId === '') return null;
  const docente = await prisma.usuario.findFirst({ where: { id: Number(docenteId), rol: 'DOCENTE' } });
  if (!docente) throw badRequest('El docente indicado no existe');
  return docente.id;
}

async function listar({ rol, activo, q }) {
  const where = {};
  if (rol) where.rol = rol;
  if (activo !== undefined && activo !== '') where.activo = activo === 'true' || activo === true;
  if (q) where.OR = [{ nombre: { contains: q } }, { email: { contains: q } }, { matricula: { contains: q } }];
  return prisma.usuario.findMany({ where, select: usuarioPublico, orderBy: { id: 'asc' } });
}

async function obtener(id) {
  const usuario = await prisma.usuario.findUnique({ where: { id }, select: usuarioPublico });
  if (!usuario) throw notFound('Usuario no encontrado');
  return usuario;
}

async function crear(datos, adminId) {
  const { nombre, email, password, rol = 'ALUMNO', matricula, docenteId } = datos;
  if (!nombre || !email || !password) throw badRequest('Nombre, email y contraseña son obligatorios');
  if (!EMAIL_RE.test(email)) throw badRequest('El email no tiene un formato válido');
  if (String(password).length < 6) throw badRequest('La contraseña debe tener al menos 6 caracteres');
  if (!ROLES.includes(rol)) throw badRequest(`Rol inválido. Valores permitidos: ${ROLES.join(', ')}`);

  const correo = String(email).trim().toLowerCase();
  if (await prisma.usuario.findUnique({ where: { email: correo } })) throw conflict('El email ya está registrado');

  const usuario = await prisma.usuario.create({
    data: {
      nombre: String(nombre).trim(),
      email: correo,
      password: await bcrypt.hash(String(password), 10),
      rol,
      matricula: matricula || null,
      docenteId: rol === 'ALUMNO' ? await validarDocente(docenteId) : null,
    },
    select: usuarioPublico,
  });
  await audit.registrar({ usuarioId: adminId, accion: 'CREAR_USUARIO', entidad: 'Usuario', entidadId: usuario.id, detalle: { rol } });
  return usuario;
}

async function actualizar(id, datos, adminId) {
  const actual = await obtener(id);
  const data = {};
  if (datos.nombre !== undefined) data.nombre = String(datos.nombre).trim();
  if (datos.email !== undefined) {
    if (!EMAIL_RE.test(datos.email)) throw badRequest('El email no tiene un formato válido');
    data.email = String(datos.email).trim().toLowerCase();
  }
  if (datos.matricula !== undefined) data.matricula = datos.matricula || null;
  if (datos.rol !== undefined) {
    if (!ROLES.includes(datos.rol)) throw badRequest('Rol inválido');
    if (id === adminId && datos.rol !== 'ADMINISTRADOR') throw badRequest('No puedes quitarte el rol de Administrador');
    data.rol = datos.rol;
  }
  const rolFinal = data.rol || actual.rol;
  if (datos.docenteId !== undefined) data.docenteId = rolFinal === 'ALUMNO' ? await validarDocente(datos.docenteId) : null;
  else if (rolFinal !== 'ALUMNO') data.docenteId = null;
  if (datos.password) {
    if (String(datos.password).length < 6) throw badRequest('La contraseña debe tener al menos 6 caracteres');
    data.password = await bcrypt.hash(String(datos.password), 10);
  }

  const usuario = await prisma.usuario.update({ where: { id }, data, select: usuarioPublico });
  await audit.registrar({
    usuarioId: adminId, accion: 'EDITAR_USUARIO', entidad: 'Usuario', entidadId: id,
    detalle: { campos: Object.keys(data).filter((c) => c !== 'password') },
  });
  return usuario;
}

// Desactivación lógica: no se elimina físicamente
async function cambiarActivo(id, activo, adminId) {
  await obtener(id);
  if (id === adminId && !activo) throw badRequest('No puedes desactivar tu propia cuenta');
  const usuario = await prisma.usuario.update({ where: { id }, data: { activo: Boolean(activo) }, select: usuarioPublico });
  await audit.registrar({
    usuarioId: adminId, accion: activo ? 'ACTIVAR_USUARIO' : 'DESACTIVAR_USUARIO', entidad: 'Usuario', entidadId: id,
  });
  return usuario;
}

module.exports = { listar, obtener, crear, actualizar, cambiarActivo, ROLES };
