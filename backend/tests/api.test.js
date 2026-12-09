/**
 * Pruebas automatizadas de la API de LabControl (Jest + Supertest).
 * Cubren autenticación, permisos por rol y las reglas de negocio RB-01 a RB-10.
 *
 * Requisitos: base de datos levantada (docker compose up -d), migraciones aplicadas y seed ejecutado.
 * Las pruebas crean sus propios datos con un sufijo único, por lo que no borran información existente.
 * Ejecutar:  npm test
 */
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

const SUF = Date.now().toString(36);
const PASS = 'Prueba123';
const api = () => request(app);

const tokens = {};
const usuarios = {};
let categoriaId;
const recursos = {};

async function crearUsuario(rol, nombre, extra = {}) {
  const res = await api()
    .post('/api/usuarios')
    .set('Authorization', `Bearer ${tokens.admin}`)
    .send({ nombre, email: `${nombre.toLowerCase()}.${SUF}@test.edu`, password: PASS, rol, ...extra });
  expect(res.status).toBe(201);
  const login = await api().post('/api/auth/login').send({ email: res.body.email, password: PASS });
  expect(login.status).toBe(200);
  return { usuario: res.body, token: login.body.token };
}

async function crearRecurso(codigo) {
  const res = await api()
    .post('/api/recursos')
    .set('Authorization', `Bearer ${tokens.admin}`)
    .send({ codigo: `${codigo}-${SUF}`, nombre: `Equipo ${codigo}`, ubicacion: 'Lab Pruebas', categoriaId });
  expect(res.status).toBe(201);
  return res.body;
}

const manana = () => new Date(Date.now() + 24 * 3600 * 1000).toISOString();
const auth = (quien) => ({ Authorization: `Bearer ${tokens[quien]}` });

beforeAll(async () => {
  const login = await api().post('/api/auth/login').send({ email: 'admin@labcontrol.edu', password: 'Lab12345' });
  if (login.status !== 200) throw new Error('Ejecuta primero el seed (npx prisma db seed)');
  tokens.admin = login.body.token;

  const cat = await api().post('/api/categorias').set(auth('admin')).send({ nombre: `Pruebas ${SUF}` });
  categoriaId = cat.body.id;

  ({ usuario: usuarios.docente, token: tokens.docente } = await crearUsuario('DOCENTE', 'Docente'));
  ({ usuario: usuarios.docente2, token: tokens.docente2 } = await crearUsuario('DOCENTE', 'DocenteDos'));
  ({ usuario: usuarios.encargado, token: tokens.encargado } = await crearUsuario('ENCARGADO', 'Encargado'));
  ({ usuario: usuarios.alumno, token: tokens.alumno } = await crearUsuario('ALUMNO', 'Alumno', { docenteId: usuarios.docente.id }));
  ({ usuario: usuarios.alumno2, token: tokens.alumno2 } = await crearUsuario('ALUMNO', 'AlumnoDos', { docenteId: usuarios.docente.id }));

  for (const c of ['A', 'B', 'C', 'D', 'E', 'F']) recursos[c] = await crearRecurso(c);
});

// Limpieza: se eliminan los datos creados por las pruebas para no ensuciar la base de desarrollo
afterAll(async () => {
  const usuariosPrueba = await prisma.usuario.findMany({ where: { email: { endsWith: `.${SUF}@test.edu` } }, select: { id: true } });
  const ids = usuariosPrueba.map((u) => u.id);
  await prisma.prestamo.deleteMany({ where: { solicitanteId: { in: ids } } });
  await prisma.auditoria.deleteMany({ where: { OR: [{ usuarioId: { in: ids } }, { detalle: { contains: SUF } }] } });
  await prisma.recurso.deleteMany({ where: { categoriaId } });
  await prisma.categoria.deleteMany({ where: { id: categoriaId } });
  await prisma.usuario.updateMany({ where: { id: { in: ids } }, data: { docenteId: null } });
  await prisma.usuario.deleteMany({ where: { id: { in: ids } } });
  await prisma.$disconnect();
});

describe('Autenticación (T3.01)', () => {
  test('registro público crea un ALUMNO con contraseña cifrada', async () => {
    const email = `nuevo.${SUF}@test.edu`;
    const res = await api().post('/api/auth/register').send({ nombre: 'Nuevo', email, password: PASS, docenteId: usuarios.docente.id });
    expect(res.status).toBe(201);
    expect(res.body.usuario.rol).toBe('ALUMNO');
    expect(res.body.usuario.password).toBeUndefined();
    const enBd = await prisma.usuario.findUnique({ where: { email } });
    expect(enBd.password).not.toBe(PASS);
    expect(enBd.password.startsWith('$2')).toBe(true);
  });

  test('registro con email duplicado responde 409 y con campos faltantes 400', async () => {
    const dup = await api().post('/api/auth/register').send({ nombre: 'X', email: `nuevo.${SUF}@test.edu`, password: PASS });
    expect(dup.status).toBe(409);
    const faltan = await api().post('/api/auth/register').send({ email: 'x@test.edu' });
    expect(faltan.status).toBe(400);
  });

  test('login correcto devuelve un JWT con el rol; incorrecto responde 401', async () => {
    const ok = await api().post('/api/auth/login').send({ email: usuarios.alumno.email, password: PASS });
    expect(ok.status).toBe(200);
    expect(jwt.decode(ok.body.token).rol).toBe('ALUMNO');
    const mal = await api().post('/api/auth/login').send({ email: usuarios.alumno.email, password: 'incorrecta' });
    expect(mal.status).toBe(401);
  });

  test('rutas protegidas: sin token 401, token inválido 401', async () => {
    expect((await api().get('/api/recursos')).status).toBe(401);
    expect((await api().get('/api/recursos').set('Authorization', 'Bearer abc.def.ghi')).status).toBe(401);
  });
});

describe('Usuarios — solo Administrador (T3.02)', () => {
  test('otros roles reciben 403', async () => {
    for (const rol of ['alumno', 'docente', 'encargado']) {
      expect((await api().get('/api/usuarios').set(auth(rol))).status).toBe(403);
    }
  });

  test('el administrador lista, edita y desactiva usuarios', async () => {
    expect((await api().get('/api/usuarios').set(auth('admin'))).status).toBe(200);
    const { usuario, token } = await crearUsuario('ALUMNO', 'Temporal', { docenteId: usuarios.docente.id });
    const edit = await api().put(`/api/usuarios/${usuario.id}`).set(auth('admin')).send({ matricula: 'T-1' });
    expect(edit.body.matricula).toBe('T-1');
    const off = await api().patch(`/api/usuarios/${usuario.id}/activo`).set(auth('admin')).send({ activo: false });
    expect(off.body.activo).toBe(false);
    // Un usuario desactivado ya no puede usar su token
    expect((await api().get('/api/auth/me').set('Authorization', `Bearer ${token}`)).status).toBe(401);
  });
});

describe('Inventario (T4.01)', () => {
  test('solo el Administrador crea recursos', async () => {
    const res = await api().post('/api/recursos').set(auth('encargado')).send({ codigo: 'X', nombre: 'X', ubicacion: 'X', categoriaId });
    expect(res.status).toBe(403);
  });

  test('filtros por categoría, estado y ubicación', async () => {
    const res = await api().get(`/api/recursos?categoriaId=${categoriaId}&estado=DISPONIBLE&ubicacion=Pruebas`).set(auth('alumno'));
    expect(res.status).toBe(200);
    expect(res.body.length).toBeGreaterThanOrEqual(6);
    expect(res.body.every((r) => r.categoriaId === categoriaId && r.estado === 'DISPONIBLE')).toBe(true);
  });

  test('CF-07: el Encargado solo edita ubicación y notas', async () => {
    const ok = await api().put(`/api/recursos/${recursos.F.id}`).set(auth('encargado')).send({ ubicacion: 'Lab Pruebas 2' });
    expect(ok.status).toBe(200);
    const no = await api().put(`/api/recursos/${recursos.F.id}`).set(auth('encargado')).send({ nombre: 'Otro' });
    expect(no.status).toBe(403);
  });
});

describe('Reglas de negocio de préstamos', () => {
  let solicitudA;

  test('RB-02: la solicitud del alumno queda PENDIENTE hasta que el docente autorice', async () => {
    const res = await api().post('/api/prestamos').set(auth('alumno'))
      .send({ recursoIds: [recursos.A.id], fechaDevolucionEstimada: manana(), motivo: 'Práctica' });
    expect(res.status).toBe(201);
    expect(res.body.estado).toBe('PENDIENTE');
    solicitudA = res.body;
    // No se puede entregar sin autorización
    const entrega = await api().patch(`/api/prestamos/${solicitudA.id}/entregar`).set(auth('encargado'));
    expect(entrega.status).toBe(409);
  });

  test('RB-07: la fecha estimada de devolución no puede ser pasada', async () => {
    const res = await api().post('/api/prestamos').set(auth('alumno'))
      .send({ recursoIds: [recursos.B.id], fechaDevolucionEstimada: '2020-01-01' });
    expect(res.status).toBe(400);
  });

  test('DG-03: un alumno no puede ver ni cancelar la solicitud de otro', async () => {
    expect((await api().get(`/api/prestamos/${solicitudA.id}`).set(auth('alumno2'))).status).toBe(404);
    expect((await api().patch(`/api/prestamos/${solicitudA.id}/cancelar`).set(auth('alumno2'))).status).toBe(403);
  });

  test('CF-01: el Administrador y un docente no asignado no pueden autorizar', async () => {
    expect((await api().patch(`/api/prestamos/${solicitudA.id}/autorizar`).set(auth('admin'))).status).toBe(403);
    expect((await api().patch(`/api/prestamos/${solicitudA.id}/autorizar`).set(auth('docente2'))).status).toBe(403);
  });

  test('el docente asignado autoriza la solicitud', async () => {
    const res = await api().patch(`/api/prestamos/${solicitudA.id}/autorizar`).set(auth('docente'));
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('AUTORIZADO');
  });

  test('RB-08: un recurso no puede tener dos préstamos activos', async () => {
    const res = await api().post('/api/prestamos').set(auth('alumno2'))
      .send({ recursoIds: [recursos.A.id], fechaDevolucionEstimada: manana() });
    expect(res.status).toBe(409);
    const disp = await api().get('/api/recursos?disponibles=true').set(auth('alumno2'));
    expect(disp.body.find((r) => r.id === recursos.A.id)).toBeUndefined();
  });

  test('RB-05: solo el Encargado entrega; el recurso pasa a PRESTADO', async () => {
    expect((await api().patch(`/api/prestamos/${solicitudA.id}/entregar`).set(auth('admin'))).status).toBe(403);
    const res = await api().patch(`/api/prestamos/${solicitudA.id}/entregar`).set(auth('encargado')).send({ notaEntrega: 'OK' });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('ENTREGADO');
    const recurso = await api().get(`/api/recursos/${recursos.A.id}`).set(auth('encargado'));
    expect(recurso.body.estado).toBe('PRESTADO');
  });

  test('RB-01 / RB-04: no se puede solicitar un recurso PRESTADO, DAÑADO o en MANTENIMIENTO', async () => {
    const danado = await api().patch(`/api/recursos/${recursos.C.id}/estado`).set(auth('encargado')).send({ estado: 'DANADO', nota: 'Pantalla rota' });
    expect(danado.status).toBe(200);
    for (const id of [recursos.A.id, recursos.C.id]) {
      const res = await api().post('/api/prestamos').set(auth('alumno2')).send({ recursoIds: [id], fechaDevolucionEstimada: manana() });
      expect(res.status).toBe(409);
    }
  });

  test('RB-06: recepción con daño deja el recurso bloqueado; el Encargado no lo puede reactivar', async () => {
    const res = await api().patch(`/api/prestamos/${solicitudA.id}/devolver`).set(auth('encargado'))
      .send({ estadoRecurso: 'MANTENIMIENTO', notaCondicion: 'Teclado con fallas' });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('DEVUELTO');
    const recurso = await api().get(`/api/recursos/${recursos.A.id}`).set(auth('encargado'));
    expect(recurso.body.estado).toBe('MANTENIMIENTO');
    const reactivar = await api().patch(`/api/recursos/${recursos.A.id}/estado`).set(auth('encargado')).send({ estado: 'DISPONIBLE' });
    expect(reactivar.status).toBe(403);
    const admin = await api().patch(`/api/recursos/${recursos.A.id}/estado`).set(auth('admin')).send({ estado: 'DISPONIBLE' });
    expect(admin.status).toBe(200);
  });

  test('RB-09: solo el Administrador da de baja un recurso', async () => {
    expect((await api().patch(`/api/recursos/${recursos.D.id}/estado`).set(auth('encargado')).send({ estado: 'BAJA' })).status).toBe(403);
    expect((await api().patch(`/api/recursos/${recursos.D.id}/estado`).set(auth('admin')).send({ estado: 'BAJA' })).status).toBe(200);
  });

  test('DG-05: la solicitud de un Docente se autoriza automáticamente', async () => {
    const res = await api().post('/api/prestamos').set(auth('docente'))
      .send({ recursoIds: [recursos.E.id], fechaDevolucionEstimada: manana() });
    expect(res.status).toBe(201);
    expect(res.body.estado).toBe('AUTORIZADO');
  });

  test('RB-10 y RB-03: un préstamo con fecha pasada se identifica como VENCIDO y bloquea nuevas solicitudes', async () => {
    const sol = await api().post('/api/prestamos').set(auth('alumno2'))
      .send({ recursoIds: [recursos.B.id], fechaDevolucionEstimada: manana() });
    await api().patch(`/api/prestamos/${sol.body.id}/autorizar`).set(auth('docente'));
    await api().patch(`/api/prestamos/${sol.body.id}/entregar`).set(auth('encargado'));
    // Se simula que pasó el tiempo: la fecha estimada queda en el pasado
    await prisma.prestamo.update({ where: { id: sol.body.id }, data: { fechaDevolucionEstimada: new Date(Date.now() - 3600 * 1000) } });

    const vencidos = await api().get('/api/prestamos?estado=VENCIDO').set(auth('alumno2'));
    expect(vencidos.body.map((p) => p.id)).toContain(sol.body.id);
    expect(vencidos.body[0].estadoMostrado).toBe('VENCIDO');

    const nueva = await api().post('/api/prestamos').set(auth('alumno2'))
      .send({ recursoIds: [recursos.F.id], fechaDevolucionEstimada: manana() });
    expect(nueva.status).toBe(409);

    // Al devolver, el alumno vuelve a poder solicitar
    await api().patch(`/api/prestamos/${sol.body.id}/devolver`).set(auth('encargado')).send({});
    const despues = await api().post('/api/prestamos').set(auth('alumno2'))
      .send({ recursoIds: [recursos.F.id], fechaDevolucionEstimada: manana() });
    expect(despues.status).toBe(201);
  });

  test('el docente rechaza una solicitud con motivo', async () => {
    const sol = await api().post('/api/prestamos').set(auth('alumno'))
      .send({ recursoIds: [recursos.B.id], fechaDevolucionEstimada: manana() });
    const res = await api().patch(`/api/prestamos/${sol.body.id}/rechazar`).set(auth('docente')).send({ motivoRechazo: 'No justificado' });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe('RECHAZADO');
  });
});

describe('Auditoría y dashboard (T6.02)', () => {
  test('el log registra las acciones críticas y solo lo consulta el Administrador', async () => {
    expect((await api().get('/api/auditoria').set(auth('encargado'))).status).toBe(403);
    const res = await api().get('/api/auditoria?entidad=Prestamo&limite=200').set(auth('admin'));
    expect(res.status).toBe(200);
    const acciones = new Set(res.body.map((a) => a.accion));
    for (const a of ['CREAR_SOLICITUD', 'AUTORIZAR_SOLICITUD', 'REGISTRAR_ENTREGA', 'REGISTRAR_DEVOLUCION', 'RECHAZAR_SOLICITUD']) {
      expect(acciones.has(a)).toBe(true);
    }
  });

  test('el dashboard devuelve indicadores distintos por rol', async () => {
    const alumno = await api().get('/api/dashboard').set(auth('alumno'));
    const encargado = await api().get('/api/dashboard').set(auth('encargado'));
    expect(alumno.body.rol).toBe('ALUMNO');
    expect(encargado.body).toHaveProperty('porEntregar');
  });
});
