// Datos iniciales de LabControl (T2.03)
// Ejecutar con: npx prisma db seed
// Es idempotente: se puede correr varias veces sin duplicar datos.
const bcrypt = require('bcryptjs');
const prisma = require('../src/config/prisma');

// Contraseña común para los usuarios de prueba (solo entorno de desarrollo)
const PASSWORD_PRUEBA = 'Lab12345';

const categorias = [
  { nombre: 'Laptops', descripcion: 'Computadoras portátiles' },
  { nombre: 'Proyectores', descripcion: 'Proyectores y pantallas' },
  { nombre: 'Cables y adaptadores', descripcion: 'HDMI, VGA, extensiones, adaptadores' },
  { nombre: 'Herramientas', descripcion: 'Herramientas de laboratorio' },
  { nombre: 'Electrónica', descripcion: 'Multímetros, kits Arduino, fuentes' },
];

const recursos = [
  { codigo: 'LAP-001', nombre: 'Laptop Dell Latitude 5420', numeroSerie: 'DL5420-A1', ubicacion: 'Laboratorio 1', categoria: 'Laptops' },
  { codigo: 'LAP-002', nombre: 'Laptop Dell Latitude 5420', numeroSerie: 'DL5420-A2', ubicacion: 'Laboratorio 1', categoria: 'Laptops' },
  { codigo: 'LAP-003', nombre: 'Laptop Lenovo ThinkPad E14', numeroSerie: 'TPE14-B7', ubicacion: 'Laboratorio 2', categoria: 'Laptops' },
  { codigo: 'PRO-001', nombre: 'Proyector Epson PowerLite', numeroSerie: 'EPS-X49-01', ubicacion: 'Almacén A', categoria: 'Proyectores' },
  { codigo: 'PRO-002', nombre: 'Proyector BenQ MS560', numeroSerie: 'BNQ-560-02', ubicacion: 'Almacén A', categoria: 'Proyectores' },
  { codigo: 'CAB-001', nombre: 'Cable HDMI 3 m', ubicacion: 'Almacén A', categoria: 'Cables y adaptadores' },
  { codigo: 'CAB-002', nombre: 'Adaptador USB-C a HDMI', ubicacion: 'Almacén A', categoria: 'Cables y adaptadores' },
  { codigo: 'HER-001', nombre: 'Kit de desarmadores de precisión', ubicacion: 'Laboratorio 3', categoria: 'Herramientas' },
  { codigo: 'ELE-001', nombre: 'Multímetro digital Fluke 101', numeroSerie: 'FLK101-77', ubicacion: 'Laboratorio 3', categoria: 'Electrónica' },
  { codigo: 'ELE-002', nombre: 'Kit Arduino Uno R3', ubicacion: 'Laboratorio 3', categoria: 'Electrónica' },
];

async function upsertUsuario({ nombre, email, rol, matricula, docenteId }, hash) {
  return prisma.usuario.upsert({
    where: { email },
    update: {},
    create: { nombre, email, rol, matricula, docenteId, password: hash },
  });
}

async function main() {
  const hash = await bcrypt.hash(PASSWORD_PRUEBA, 10);

  for (const c of categorias) {
    await prisma.categoria.upsert({ where: { nombre: c.nombre }, update: {}, create: c });
  }

  await upsertUsuario({ nombre: 'Administrador General', email: 'admin@labcontrol.edu', rol: 'ADMINISTRADOR' }, hash);
  await upsertUsuario({ nombre: 'Encargado de Laboratorio', email: 'encargado@labcontrol.edu', rol: 'ENCARGADO' }, hash);
  const docente1 = await upsertUsuario({ nombre: 'Mtra. Laura Gómez', email: 'docente1@labcontrol.edu', rol: 'DOCENTE' }, hash);
  const docente2 = await upsertUsuario({ nombre: 'Mtro. Carlos Ruiz', email: 'docente2@labcontrol.edu', rol: 'DOCENTE' }, hash);
  await upsertUsuario(
    { nombre: 'Ana Martínez', email: 'alumno1@labcontrol.edu', rol: 'ALUMNO', matricula: 'A2026001', docenteId: docente1.id },
    hash,
  );
  await upsertUsuario(
    { nombre: 'Luis Hernández', email: 'alumno2@labcontrol.edu', rol: 'ALUMNO', matricula: 'A2026002', docenteId: docente2.id },
    hash,
  );

  for (const r of recursos) {
    const categoria = await prisma.categoria.findUnique({ where: { nombre: r.categoria } });
    const { categoria: _c, ...datos } = r;
    await prisma.recurso.upsert({
      where: { codigo: r.codigo },
      update: {},
      create: { ...datos, categoriaId: categoria.id },
    });
  }

  console.log('Seed completado:');
  console.log(`  Categorías: ${await prisma.categoria.count()}`);
  console.log(`  Usuarios:   ${await prisma.usuario.count()} (contraseña de prueba: ${PASSWORD_PRUEBA})`);
  console.log(`  Recursos:   ${await prisma.recurso.count()}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
