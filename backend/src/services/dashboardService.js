// Indicadores del panel según el rol (usado por el Dashboard del frontend)
const prisma = require('../config/prisma');

const ahora = () => new Date();
const vencidoWhere = () => ({ estado: 'ENTREGADO', fechaDevolucionEstimada: { lt: ahora() } });

async function agrupar(modelo, campo, where = {}) {
  const filas = await prisma[modelo].groupBy({ by: [campo], where, _count: { _all: true } });
  return Object.fromEntries(filas.map((f) => [f[campo], f._count._all]));
}

async function resumen(usuario) {
  const recursosDisponibles = await prisma.recurso.count({ where: { estado: 'DISPONIBLE' } });

  switch (usuario.rol) {
    case 'ALUMNO': {
      const mios = { solicitanteId: usuario.id };
      return {
        rol: usuario.rol,
        recursosDisponibles,
        pendientes: await prisma.prestamo.count({ where: { ...mios, estado: 'PENDIENTE' } }),
        autorizados: await prisma.prestamo.count({ where: { ...mios, estado: 'AUTORIZADO' } }),
        enPrestamo: await prisma.prestamo.count({ where: { ...mios, estado: 'ENTREGADO' } }),
        vencidos: await prisma.prestamo.count({ where: { ...mios, ...vencidoWhere() } }),
      };
    }
    case 'DOCENTE': {
      const deAlumnos = { solicitante: { docenteId: usuario.id } };
      return {
        rol: usuario.rol,
        recursosDisponibles,
        alumnos: await prisma.usuario.count({ where: { docenteId: usuario.id, activo: true } }),
        solicitudesPorAutorizar: await prisma.prestamo.count({ where: { ...deAlumnos, estado: 'PENDIENTE' } }),
        vencidosDeAlumnos: await prisma.prestamo.count({ where: { ...deAlumnos, ...vencidoWhere() } }),
        misPrestamosActivos: await prisma.prestamo.count({
          where: { solicitanteId: usuario.id, estado: { in: ['AUTORIZADO', 'ENTREGADO'] } },
        }),
      };
    }
    case 'ENCARGADO':
      return {
        rol: usuario.rol,
        recursosDisponibles,
        porEntregar: await prisma.prestamo.count({ where: { estado: 'AUTORIZADO' } }),
        porRecibir: await prisma.prestamo.count({ where: { estado: 'ENTREGADO' } }),
        vencidos: await prisma.prestamo.count({ where: vencidoWhere() }),
        recursosBloqueados: await prisma.recurso.count({ where: { estado: { in: ['DANADO', 'MANTENIMIENTO'] } } }),
      };
    default:
      return {
        rol: usuario.rol,
        recursosDisponibles,
        usuariosPorRol: await agrupar('usuario', 'rol', { activo: true }),
        recursosPorEstado: await agrupar('recurso', 'estado'),
        prestamosPorEstado: await agrupar('prestamo', 'estado'),
        vencidos: await prisma.prestamo.count({ where: vencidoWhere() }),
        totalAuditoria: await prisma.auditoria.count(),
      };
  }
}

module.exports = { resumen };
