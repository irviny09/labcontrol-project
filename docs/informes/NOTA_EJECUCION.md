# Nota sobre la ejecución de la Fase 6 (desarrollo)

**Fecha:** 9 de diciembre de 2026

## Quién ejecutó cada parte

| Fases / tareas | Ejecutado por |
|---|---|
| Fases 1–5 de la metodología: análisis, matriz de actores, arquitectura, stack y plan | **Cline**, con revisión y correcciones del equipo (ver `INTERACCIONES_CLINE.md` y el historial de Cline) |
| Tarea **T1.01** | **Cline** (proveedor Google Gemini) |
| Tareas **T1.02 a T8.02** | **Claude (Anthropic)**, siguiendo `docs/PLAN_DESARROLLO.md` |

## Motivo
Durante la ejecución del plan se agotó primero el límite diario del modelo gratuito de Cline y después la cuota del proveedor alternativo (Gemini). Para no detener el proyecto, el equipo decidió continuar la implementación con otro asistente de IA (Claude), respetando el plan aprobado, la arquitectura y el stack, y manteniendo un informe por tarea.

Este documento deja constancia del cambio de herramienta de forma transparente.

## Cómo se verificó
- **Backend:** 24 pruebas automatizadas (Jest + Supertest) contra MySQL 8.0, todas aprobadas (`resultados/jest_resultados.txt`).
- **API:** 4 colecciones de Postman ejecutadas con Newman, con 118 aserciones y 0 fallos (`resultados/postman_newman_resultados.txt`).
- **Frontend:** `npm run build` y `npm run lint` sin errores; prueba E2E en navegador con Playwright del flujo completo (`tests/e2e/flujo_e2e.py`, capturas en `docs/evidencias/e2e_automatizado/`).
- Esas verificaciones se hicieron en un entorno Linux con MySQL 8.0. **El equipo debe repetir la instalación y las pruebas en Windows con Docker** (pasos en `README.md`) y guardar sus propias capturas como evidencia de la Fase 8.

## Desviaciones respecto al plan (justificadas en cada informe)
1. *Rol* y *EstadoRecurso* son **enums** en lugar de tablas (T2.01).
2. *Solicitud* y *Préstamo* se unificaron en el modelo `Prestamo` con estados (T2.01).
3. El estado VENCIDO se **calcula** y no se almacena (RB-10).
4. La auditoría se registra desde los servicios, dentro de la transacción, en lugar de un `auditMiddleware` genérico (T6.02).
5. Prisma usa el motor `client` con el adaptador MariaDB/MySQL (T1.03).
6. Se agregaron las pantallas *Mis préstamos* y *Préstamos (admin)*, que no venían en el plan.
7. `PLAN_DESARROLLO.md` tiene las secciones de las Fases 6 y 7 duplicadas por un error al generarlo. No afecta al contenido.
