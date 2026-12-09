const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const { badRequest, unauthorized, conflict } = require('../utils/httpError');
const { EMAIL_RE } = require('../utils/parse');
const audit = require('./auditService');

const usuarioPublico = {
  id: true, nombre: true, email: true, rol: true, matricula: true, activo: true, docenteId: true,
  docente: { select: { id: true, nombre: true } },
};

function generarToken(usuario) {
  return jwt.sign({ sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

// Registro público: siempre crea un ALUMNO (los demás roles los crea el Administrador)
async function registrar({ nombre, email, password, matricula, docenteId }) {
  const faltantes = [];
  if (!nombre || !String(nombre).trim()) faltantes.push('nombre');
  if (!email) faltantes.push('email');
  if (!password) faltantes.push('password');
  if (faltantes.length) throw badRequest('Faltan campos obligatorios', { faltantes });
  if (!EMAIL_RE.test(email)) throw badRequest('El email no tiene un formato válido');
  if (String(password).length < 6) throw badRequest('La contraseña debe tener al menos 6 caracteres');

  const correo = String(email).trim().toLowerCase();
  const existe = await prisma.usuario.findUnique({ where: { email: correo } });
  if (existe) throw conflict('El email ya está registrado');

  let docente = null;
  if (docenteId) {
    docente = await prisma.usuario.findFirst({
      where: { id: Number(docenteId), rol: 'DOCENTE', activo: true },
    });
    if (!docente) throw badRequest('El docente seleccionado no existe');
  }

  const usuario = await prisma.usuario.create({
    data: {
      nombre: String(nombre).trim(),
      email: correo,
      password: await bcrypt.hash(String(password), 10),
      rol: 'ALUMNO',
      matricula: matricula || null,
      docenteId: docente ? docente.id : null,
    },
    select: usuarioPublico,
  });
  await audit.registrar({ usuarioId: usuario.id, accion: 'REGISTRO', entidad: 'Usuario', entidadId: usuario.id });
  return usuario;
}

async function login({ email, password }) {
  if (!email || !password) throw badRequest('Email y contraseña son obligatorios');
  const usuario = await prisma.usuario.findUnique({ where: { email: String(email).trim().toLowerCase() } });
  if (!usuario || !(await bcrypt.compare(String(password), usuario.password))) {
    throw unauthorized('Credenciales incorrectas');
  }
  if (!usuario.activo) throw unauthorized('La cuenta está desactivada');

  const token = generarToken(usuario);
  await audit.registrar({ usuarioId: usuario.id, accion: 'LOGIN', entidad: 'Usuario', entidadId: usuario.id });
  const { password: _omit, createdAt, updatedAt, ...datos } = usuario;
  return { token, usuario: datos };
}

async function perfil(id) {
  return prisma.usuario.findUnique({ where: { id }, select: usuarioPublico });
}

// Lista pública de docentes para elegir al registrarse (solo id y nombre)
async function docentesActivos() {
  return prisma.usuario.findMany({
    where: { rol: 'DOCENTE', activo: true },
    select: { id: true, nombre: true },
    orderBy: { nombre: 'asc' },
  });
}

module.exports = { registrar, login, perfil, docentesActivos, usuarioPublico };
