# PLAN DE DESARROLLO — LabControl


**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.1 (Consolidado)  
**Fecha:** 9 de diciembre de 2026  
**Estado:** Plan aprobado para ejecución  
**Basado en:** docs/ANALISIS_PROBLEMA.md, docs/matriz_actores.md, docs/PROPUESTA_ARQUITECTURA.md, docs/PROPUESTA_STACK.md

---

## Arquitectura y estrategia de integración

- **Arquitectura:** Monolítica modular, backend organizado en capas (rutas/controladores → servicios → acceso a datos), frontend React separado vía API REST.
- **Integración:** Cada pantalla del frontend se conecta a su API real en la misma tarea en que se crea. La Fase de Integración se reserva para configuración común (cliente HTTP, contexto JWT, rutas protegidas por rol) y verificación de flujos completos.
- **Pruebas:** Cada fase de backend incluye pruebas con Postman y validación de reglas de negocio y permisos por rol.

---

## Fase 1: Configuración (proyecto y dependencias) — 4 tareas

### T1.01 — Estructura de carpetas + proyectos base (backend Node.js+Express, frontend React+Vite)

**Descripción:** Crear la estructura base de directorios y los proyectos iniciales de backend y frontend.

**Archivos a crear:**
- `backend/package.json`
- `backend/server.js` (punto de entrada)
- `frontend/package.json` (vía `npm create vite@latest frontend -- --template react`)
- `frontend/vite.config.js`

**Dependencias:** Ninguna.

**Resultado esperado:** Servidor backend responde en ruta raíz; frontend Vite carga en el navegador.

**Criterios de aceptación:** Al ejecutar `node server.js`, el servidor inicia y responde a una petición GET en la ruta raíz. `npm run dev` inicia Vite y la aplicación carga en `http://localhost:5173`.

**Pruebas:** Ejecutar el servidor y hacer una petición HTTP a la ruta raíz; ejecutar `npm run dev` y acceder al puerto de Vite.

---

### T1.02 — Docker Compose MySQL 8.0 (puerto 3307), `.env.example`, `.gitignore`

**Descripción:** Configurar MySQL 8.0 en Docker expuesto en el puerto 3307 del host para evitar conflictos locales. Definir variables de entorno y archivos a excluir del control de versiones.

**Archivos a crear:**
- `docker-compose.yml` (en la raíz del repositorio)
- `backend/.env.example`
- `backend/.gitignore`
- `frontend/.gitignore`

**Dependencias:** T1.01.

**Resultado esperado:** Se puede levantar MySQL con `docker compose up` y conectarse desde el host en `localhost:3307`. El archivo `.env.example` contiene las claves `DATABASE_URL`, `JWT_SECRET`, `PORT`; `node_modules` y `.env` están en `.gitignore`.

**Criterios de aceptación:** El contenedor de MySQL está corriendo y acepta conexiones en el puerto 3307.

**Pruebas:** Ejecutar `docker compose up -d` y conectar con un cliente MySQL al puerto 3307.

---

### T1.03 — Prisma instalado y configurado con conexión a MySQL

**Descripción:** Instalar Prisma como dependencia de desarrollo y producción, inicializar Prisma con proveedor MySQL.

**Archivos a crear/modificar:**
- `backend/package.json` (modificar, agregar `prisma` y `@prisma/client`)
- `backend/prisma/schema.prisma` (crear, configuración inicial de datasource)

**Dependencias:** T1.02.

**Resultado esperado:** Prisma está configurado y puede conectar a la base de datos MySQL en el puerto 3307.

**Criterios de aceptación:** `npx prisma --version` funciona y el archivo `schema.prisma` tiene el datasource de MySQL.

**Pruebas:** Ejecutar `npx prisma validate` sin errores.

---

### T1.04 — Servidor backend Express corriendo con middlewares base

**Descripción:** Configurar el servidor Express con middlewares base (cors, dotenv, json) y punto de entrada.

**Archivos a crear/modificar:**
- `backend/src/app.js` o `backend/server.js`

**Dependencias:** T1.02, T1.03.

**Resultado esperado:** Backend responde HTTP en puerto configurado; middlewares activos.

**Criterios de aceptación:** Petición GET a ruta raíz responde con código 200.

**Pruebas:** Ejecutar el servidor y hacer una petición HTTP a la ruta raíz.


---

## Fase 2: Base de datos (modelo y migraciones) — 3 tareas

### T2.01 — Definir `schema.prisma` completo

**Descripción:** Definir todos los modelos de datos: Usuario, Rol, Recurso, Categoría, EstadoRecurso, SolicitudPréstamo, Préstamo, LogAuditoría, con sus relaciones.

**Archivos a crear/modificar:**
- `backend/prisma/schema.prisma` (modificar, agregar todos los modelos y relaciones)

**Dependencias:** T1.03.

**Resultado esperado:** El esquema de base de datos refleja todos los requisitos del análisis (usuarios con roles, recursos con estados, préstamos con solicitudes y autorizaciones, log de auditoría).

**Criterios de aceptación:** `npx prisma validate` pasa sin errores y todos los modelos definidos están relacionados correctamente.

**Pruebas:** Validar el esquema con Prisma.

---

### T2.02 — Ejecutar migración inicial en MySQL

**Descripción:** Crear y aplicar la primera migración de la base de datos en MySQL.

**Archivos a crear:**
- `backend/prisma/migrations/` (carpeta generada por Prisma)

**Dependencias:** T2.01.

**Resultado esperado:** La base de datos MySQL contiene todas las tablas definidas en el schema.

**Criterios de aceptación:** Se pueden consultar las tablas creadas en MySQL Workbench o cliente similar.

**Pruebas:** Consultar `SHOW TABLES` en MySQL y verificar que existan todas las tablas del schema.

---

### T2.03 — Seed de datos iniciales

**Descripción:** Poblar la base de datos con roles (Alumno, Docente, Encargado, Administrador), categorías de recursos, estados posibles y un usuario administrador inicial.

**Archivos a crear:**
- `backend/prisma/seed.js` (crear)

**Dependencias:** T2.02.

**Resultado esperado:** La base de datos tiene datos maestros para iniciar el sistema sin necesidad de crear todo manualmente desde la UI.

**Criterios de aceptación:** Al ejecutar el seed, se insertan los roles, categorías, estados y al menos un administrador.

**Pruebas:** Ejecutar `npx prisma db seed` y verificar los registros en la base de datos.

---

## Fase 3: Usuarios y autenticación (JWT, roles, bcrypt) — 4 tareas

### T3.01 — Registro de usuario (bcrypt), login (JWT), middleware auth, middleware roles

**Descripción:** Implementar endpoint de registro con contraseña hasheada, endpoint de login que devuelve JWT, middleware de autenticación JWT y middleware de autorización por roles.

**Archivos a crear/modificar:**
- `backend/src/controllers/authController.js` (crear)
- `backend/src/services/authService.js` (crear)
- `backend/src/middleware/authMiddleware.js` (crear)
- `backend/src/middleware/roleMiddleware.js` (crear)
- `backend/src/routes/authRoutes.js` (crear)

**Dependencias:** T2.03, T1.04.

**Resultado esperado:** Registro crea usuario con contraseña hasheada; login devuelve JWT; rutas protegidas rechazan sin token (401); roles restringen acceso (403).

**Criterios de aceptación:** El endpoint responde 201 al crear un usuario y 400 si el email ya existe o faltan campos. El token JWT se puede decodificar y contiene el rol del usuario. La expiración es configurable (ej. 30 minutos).

**Pruebas:** Probar con Postman: registro exitoso, email duplicado, campos faltantes; login con credenciales correctas e incorrectas; ruta protegida sin token; acceso por rol incorrecto.

---

### T3.02 — CRUD de usuarios (solo administrador)

**Descripción:** Endpoints para listar, obtener, editar y desactivar usuarios (solo administrador).

**Archivos a crear/modificar:**
- `backend/src/controllers/userController.js` (crear)
- `backend/src/services/userService.js` (crear)
- `backend/src/routes/userRoutes.js` (crear)

**Dependencias:** T3.01.

**Resultado esperado:** El administrador puede ver la lista de usuarios, editar sus datos y desactivar cuentas sin eliminarlas físicamente. Otros roles reciben 403.

**Criterios de aceptación:** CRUD de usuarios funciona con autenticación JWT y rol de administrador requerido.

**Pruebas:** Probar cada operación CRUD como administrador y verificar que otros roles reciban 403.

---

### T3.03 — Pruebas Postman de autenticación y autorización (permisos por rol)

**Descripción:** Crear colección de Postman para probar registro, login, middleware de autenticación y autorización por roles.

**Archivos a crear:**
- `tests/postman/auth_collection.json` (crear)

**Dependencias:** T3.01, T3.02.

**Resultado esperado:** Todas las peticiones de autenticación funcionan y devuelven los códigos de estado esperados.

**Criterios de aceptación:** Login exitoso devuelve token; login fallido devuelve 401; rutas protegidas sin token devuelven 401.

**Pruebas:** Ejecutar la colección en Postman y verificar respuestas.

---

### T3.04 — Pruebas de reglas de negocio RB-01 y RB-04

**Descripción:** Validar que las reglas de disponibilidad de recursos se apliquen correctamente en el contexto de usuarios y préstamos.

**Archivos a crear:** Ninguno (casos de prueba documentados).

**Dependencias:** T3.01.

**Resultado esperado:** Las reglas de negocio RB-01 (solo recursos disponibles para préstamo) y RB-04 (estados bloqueados no pueden ser seleccionados) se aplican correctamente.

**Criterios de aceptación:** Un recurso en estado "Prestado", "Dañado", "En mantenimiento" o "Dado de baja" no puede ser seleccionado para un nuevo préstamo.

**Pruebas:** Crear un recurso en estado no disponible y verificar que no se pueda incluir en una solicitud de préstamo.


---

## Fase 4: Inventario / catálogo de equipos — 3 tareas

### T4.01 — CRUD de recursos + filtros + disponibilidad + cambio de estado

**Descripción:** Implementar endpoints para crear, listar, obtener y editar recursos del inventario. Agregar filtros por categoría, estado y ubicación. Implementar lógica de disponibilidad (solo recursos "Disponible" para préstamo). Permitir al encargado marcar un recurso como Dañado/En mantenimiento y al administrador restablecerlo a Disponible.

**Archivos a crear/modificar:**
- `backend/src/controllers/resourceController.js` (crear)
- `backend/src/services/resourceService.js` (crear)
- `backend/src/routes/resourceRoutes.js` (crear)

**Dependencias:** T2.03, T3.01.

**Resultado esperado:** Se pueden registrar nuevos recursos y consultar el inventario con los campos definidos en el análisis. Los filtros funcionan individualmente y en combinación. Un recurso en estado "Prestado" no aparece como disponible para solicitar préstamo. El encargado puede cambiar el estado de un recurso a Dañado/En mantenimiento; solo el administrador puede volverlo a Disponible o darlo de baja lógica.

**Criterios de aceptación:** POST a `/resources` crea un recurso; GET a `/resources` devuelve la lista; GET con filtros devuelve solo recursos que coincidan; un recurso "Prestado" no se puede seleccionar para préstamo.

**Pruebas:** Probar con Postman: crear, listar, filtrar, editar; cambiar estado como encargado y admin; verificar bloqueo de recursos no disponibles.

---

### T4.02 — Pruebas Postman de inventario

**Descripción:** Crear colección de Postman para probar CRUD de recursos, filtros y cambio de estados.

**Archivos a crear:**
- `tests/postman/inventory_collection.json` (crear)

**Dependencias:** T4.01.

**Resultado esperado:** Todas las operaciones de inventario responden correctamente según el rol.

**Criterios de aceptación:** CRUD y filtros responden correctamente por rol.

**Pruebas:** Ejecutar la colección en Postman y verificar cada endpoint.

---

### T4.03 — Pruebas de regla de negocio RB-08

**Descripción:** Validar que un recurso solo pueda tener un préstamo activo a la vez.

**Archivos a crear:** Ninguno (casos de prueba documentados).

**Dependencias:** T4.01.

**Resultado esperado:** Un recurso no puede tener dos préstamos activos simultáneos.

**Criterios de aceptación:** Al intentar crear un segundo préstamo activo para un recurso ya prestado, el sistema rechaza la operación.

**Pruebas:** Crear un préstamo activo para un recurso y verificar que no se pueda crear otro préstamo activo para el mismo recurso.

---

## Fase 5: Préstamos (solicitud y autorización) — 3 tareas

### T5.01 — Solicitud de préstamo (alumno) + autorización/rechazo (docente) + validaciones

**Descripción:** Implementar endpoint para que un alumno cree una solicitud de préstamo seleccionando recurso(s) disponible(s) y fecha estimada de devolución. Implementar endpoint para que un docente autorice o rechace solicitudes pendientes de sus alumnos. Validar disponibilidad de recursos al solicitar (RB-08). Implementar regla RB-03 (alumno con préstamo vencido no puede solicitar).

**Archivos a crear/modificar:**
- `backend/src/controllers/loanRequestController.js` (crear)
- `backend/src/controllers/loanAuthorizationController.js` (crear)
- `backend/src/services/loanRequestService.js` (crear)
- `backend/src/services/loanAuthorizationService.js` (crear)
- `backend/src/routes/loanRequestRoutes.js` (crear)
- `backend/src/routes/loanAuthorizationRoutes.js` (crear)

**Dependencias:** T4.01, T3.01.

**Resultado esperado:** Un alumno autenticado puede crear una solicitud de préstamo que queda en estado "Pendiente de autorización". Un docente puede ver solicitudes pendientes de sus alumnos y autorizarlas (pasan a "Autorizado") o rechazarlas (pasan a "Rechazado"). No se puede crear una solicitud para un recurso que ya esté prestado. Un alumno con préstamo vencido no puede crear nueva solicitud.

**Criterios de aceptación:** POST a `/loan-requests` crea la solicitud y la asocia al alumno autenticado. Solo el docente vinculado al alumno puede autorizar; otros roles reciben 403.

**Pruebas:** Probar con Postman: crear solicitud como alumno; autorizar y rechazar como docente; intentar con recurso ya prestado; intentar con alumno vencido.

---

### T5.02 — Consultas de préstamos por usuario y estado

**Descripción:** Endpoints para consultar préstamos activos, pendientes, entregados, devueltos y vencidos, filtrados por usuario según el rol.

**Archivos a crear/modificar:**
- `backend/src/controllers/loanController.js` (crear)
- `backend/src/services/loanService.js` (crear)
- `backend/src/routes/loanRoutes.js` (crear)

**Dependencias:** T5.01.

**Resultado esperado:** Cada rol puede consultar los préstamos según sus permisos (alumno: los suyos; docente: los de sus alumnos; encargado: pendientes de entrega/devolución; administrador: todos).

**Criterios de aceptación:** Las consultas devuelven solo los préstamos permitidos según el rol del usuario autenticado.

**Pruebas:** Probar consultas de préstamos desde cada rol y verificar filtrado correcto.

---

### T5.03 — Pruebas Postman de préstamos y reglas RB-02, RB-03

**Descripción:** Crear colección de Postman para probar creación de solicitudes, autorización, rechazo y reglas de negocio.

**Archivos a crear:**
- `tests/postman/loans_collection.json` (crear)

**Dependencias:** T5.01, T5.02.

**Resultado esperado:** El flujo de préstamo (solicitud → autorización/rechazo) funciona correctamente. RB-02 (autorización docente previa) y RB-03 (alumno vencido no solicita) están validadas.

**Criterios de aceptación:** Un alumno con préstamo vencido no puede crear nueva solicitud.

**Pruebas:** Ejecutar la colección y probar escenarios de autorización y bloqueo por vencimiento.


---

## Fase 6: Entregas y devoluciones — 2 tareas

### T6.01 — Entrega física (encargado) + recepción física (encargado) + nota de condición

**Descripción:** Implementar endpoint para que el encargado de laboratorio confirme la entrega de un préstamo autorizado, marcando el préstamo como "Entregado" y el recurso como "Prestado". Implementar endpoint para que el encargado confirme la recepción del recurso devuelto, marcando el préstamo como "Devuelto" y actualizando el estado del recurso. Incluir campo opcional de nota de condición.

**Archivos a crear/modificar:**
- `backend/src/controllers/deliveryController.js` (crear)
- `backend/src/controllers/returnController.js` (crear)
- `backend/src/services/deliveryService.js` (crear)
- `backend/src/services/returnService.js` (crear)
- `backend/src/routes/deliveryRoutes.js` (crear)
- `backend/src/routes/returnRoutes.js` (crear)

**Dependencias:** T5.01, T4.01, T3.01.

**Resultado esperado:** Solo el encargado puede marcar un préstamo autorizado como "Entregado" y cambiar el estado del recurso a "Prestado". Al recibir un recurso, el encargado puede registrar nota de condición y cambiar el estado del recurso (Disponible, Dañado o En mantenimiento). El préstamo pasa a "Devuelto".

**Criterios de aceptación:** Un préstamo en estado "Autorizado" puede pasar a "Entregado" solo por el encargado; el recurso asociado pasa a "Prestado". Un préstamo "Entregado" puede pasar a "Devuelto"; el recurso se actualiza según la nota de condición.

**Pruebas:** Probar con Postman: entregar préstamo autorizado; recibir recurso en buen estado (pasa a Disponible); recibir recurso en mal estado (pasa a Dañado/En mantenimiento); verificar que no se pueda entregar un préstamo no autorizado.

---

### T6.02 — Log de auditoría + pruebas de reglas de negocio RB-01 a RB-10

**Descripción:** Registrar en el log de auditoría cada acción crítica: creación de préstamo, autorización, entrega, recepción, cambio de estado de recurso. Validar todas las reglas de negocio del sistema.

**Archivos a crear/modificar:**
- `backend/src/services/auditService.js` (crear)
- `backend/src/middleware/auditMiddleware.js` (crear)
- `tests/postman/deliveries_collection.json` (crear)

**Dependencias:** T6.01, T3.01 a T5.03.

**Resultado esperado:** Cada acción crítica registra usuario, fecha/hora, acción realizada y entidad afectada. El administrador puede consultar el log de auditoría. Todas las reglas de negocio RB-01 a RB-10 están validadas.

**Criterios de aceptación:** El administrador puede consultar el log de auditoría y ver quién hizo qué y cuándo. RB-01 a RB-10 están cubiertas por al menos una prueba cada una.

**Pruebas:** Realizar varias acciones en el sistema y verificar que aparecen en el log de auditoría. Ejecutar la colección de Postman de entregas/devoluciones. Ejecutar casos de prueba para cada regla de negocio.

---

## Fase 7: Frontend (React + Vite, cada pantalla conectada a su API) — 8 tareas

### T7.01 — Login y Register conectados a API de autenticación

**Descripción:** Páginas de inicio de sesión y registro de usuarios con formulario y validación básica, conectadas a los endpoints del backend.

**Archivos a crear:**
- `frontend/src/pages/Login.jsx` (crear)
- `frontend/src/pages/Register.jsx` (crear)

**Dependencias:** T3.01.

**Resultado esperado:** El usuario puede registrarse e iniciar sesión desde la interfaz; el token se almacena en el contexto de autenticación.

**Criterios de aceptación:** Login exitoso redirige al dashboard; login fallido muestra mensaje de error.

**Pruebas:** Probar registro y login completo desde el navegador.

---

### T7.02 — Dashboard por rol conectado a API

**Descripción:** Pantalla de inicio que muestra información relevante según el rol del usuario (préstamos activos para alumno, solicitudes pendientes para docente, entregas pendientes para encargado, reportes para administrador).

**Archivos a crear:**
- `frontend/src/pages/Dashboard.jsx` (crear)

**Dependencias:** T3.01, T7.01.

**Resultado esperado:** Cada rol ve un dashboard personalizado al iniciar sesión.

**Criterios de aceptación:** El dashboard muestra datos distintos según el rol autenticado.

**Pruebas:** Acceder al dashboard con cada rol y verificar el contenido mostrado.

---

### T7.03 — Inventario con filtros conectado a API

**Descripción:** Tabla o lista de recursos del inventario con filtros por categoría, estado y ubicación, conectada a la API del backend.

**Archivos a crear:**
- `frontend/src/pages/Inventory.jsx` (crear)
- `frontend/src/components/ResourceTable.jsx` (crear)

**Dependencias:** T4.01, T7.01.

**Resultado esperado:** Se puede ver el inventario completo y aplicar filtros para encontrar recursos disponibles.

**Criterios de aceptación:** Los filtros funcionan y la lista se actualiza sin recargar la página.

**Pruebas:** Probar cada filtro en la interfaz.

---

### T7.04 — Solicitud de préstamo (alumno) conectada a API

**Descripción:** Formulario para que el alumno seleccione recurso(s) disponible(s) y defina fecha estimada de devolución, conectado a la API de préstamos.

**Archivos a crear:**
- `frontend/src/pages/RequestLoan.jsx` (crear)

**Dependencias:** T7.03, T5.01.

**Resultado esperado:** El alumno puede crear una solicitud de préstamo que queda pendiente de autorización.

**Criterios de aceptación:** Solo se pueden seleccionar recursos disponibles; la fecha de devolución no puede ser anterior a la actual.

**Pruebas:** Probar creación de solicitud y validación de fecha.

---

### T7.05 — Autorización de préstamos (docente) conectada a API

**Descripción:** Lista de solicitudes pendientes de los alumnos del docente con botones para autorizar o rechazar, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/AuthorizeLoans.jsx` (crear)

**Dependencias:** T5.01, T7.01.

**Resultado esperado:** El docente puede revisar y autorizar/rechazar solicitudes de sus alumnos.

**Criterios de aceptación:** Al autorizar, la solicitud cambia de estado; al rechazar, se puede agregar motivo opcional.

**Pruebas:** Probar autorización y rechazo de solicitudes.

---

### T7.06 — Entregas/Devoluciones (encargado) conectada a API

**Descripción:** Interfaz para que el encargado confirme entregas físicas (préstamos autorizados) y recepciones (préstamos entregados), con registro de nota de condición, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/Deliveries.jsx` (crear)

**Dependencias:** T6.01, T7.01.

**Resultado esperado:** El encargado puede marcar préstamos como entregados y recibir recursos devueltos.

**Criterios de aceptación:** La entrega cambia el préstamo a "Entregado"; la recepción cambia a "Devuelto" y permite nota de condición.

**Pruebas:** Probar flujo completo de entrega y recepción.

---

### T7.07 — Administración de usuarios y catálogos (admin) conectada a API

**Descripción:** Interfaz para que el administrador gestione usuarios, categorías y estados de recursos, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/Admin.jsx` (crear)

**Dependencias:** T3.02, T4.01, T7.01.

**Resultado esperado:** El administrador puede crear, editar y desactivar usuarios; gestionar categorías y estados.

**Criterios de aceptación:** Todas las operaciones de administración funcionan desde la interfaz.

**Pruebas:** Probar CRUD de usuarios y catálogos como administrador.

---

### T7.08 — Servicio axios + contexto de autenticación + rutas protegidas por rol

**Descripción:** Configurar axios con base URL, interceptor para agregar token JWT automáticamente, contexto de React para manejar el estado de autenticación, y rutas protegidas que redirijan al login si no hay autenticación y restrinjan acceso según el rol.

**Archivos a crear:**
- `frontend/src/services/api.js` (crear)
- `frontend/src/context/AuthContext.jsx` (crear)
- `frontend/src/components/PrivateRoute.jsx` (crear)
- `frontend/src/App.jsx` (modificar)

**Dependencias:** T3.03, T7.01.

**Resultado esperado:** Todas las peticiones al backend incluyen el token JWT; el estado de autenticación persiste en la sesión del navegador; las rutas protegidas redirigen al login si no hay autenticación.

**Criterios de aceptación:** Al recargar la página, el usuario sigue autenticado; al cerrar sesión, se elimina el token. Las peticiones incluyen el header Authorization.

**Pruebas:** Verificar que las peticiones incluyen el header Authorization y que el logout funciona. Intentar acceder a URLs restringidas sin autenticación o con rol incorrecto.


---

## Fase 6: Entregas y devoluciones — 2 tareas

### T6.01 — Entrega física (encargado) + recepción física (encargado) + nota de condición

**Descripción:** Implementar endpoint para que el encargado de laboratorio confirme la entrega de un préstamo autorizado, marcando el préstamo como "Entregado" y el recurso como "Prestado". Implementar endpoint para que el encargado confirme la recepción del recurso devuelto, marcando el préstamo como "Devuelto" y actualizando el estado del recurso. Incluir campo opcional de nota de condición.

**Archivos a crear/modificar:**
- `backend/src/controllers/deliveryController.js` (crear)
- `backend/src/controllers/returnController.js` (crear)
- `backend/src/services/deliveryService.js` (crear)
- `backend/src/services/returnService.js` (crear)
- `backend/src/routes/deliveryRoutes.js` (crear)
- `backend/src/routes/returnRoutes.js` (crear)

**Dependencias:** T5.01, T4.01, T3.01.

**Resultado esperado:** Solo el encargado puede marcar un préstamo autorizado como "Entregado" y cambiar el estado del recurso a "Prestado". Al recibir un recurso, el encargado puede registrar nota de condición y cambiar el estado del recurso (Disponible, Dañado o En mantenimiento). El préstamo pasa a "Devuelto".

**Criterios de aceptación:** Un préstamo en estado "Autorizado" puede pasar a "Entregado" solo por el encargado; el recurso asociado pasa a "Prestado". Un préstamo "Entregado" puede pasar a "Devuelto"; el recurso se actualiza según la nota de condición.

**Pruebas:** Probar con Postman: entregar préstamo autorizado; recibir recurso en buen estado (pasa a Disponible); recibir recurso en mal estado (pasa a Dañado/En mantenimiento); verificar que no se pueda entregar un préstamo no autorizado.

---

### T6.02 — Log de auditoría + pruebas de reglas de negocio RB-01 a RB-10

**Descripción:** Registrar en el log de auditoría cada acción crítica: creación de préstamo, autorización, entrega, recepción, cambio de estado de recurso. Validar todas las reglas de negocio del sistema.

**Archivos a crear/modificar:**
- `backend/src/services/auditService.js` (crear)
- `backend/src/middleware/auditMiddleware.js` (crear)
- `tests/postman/deliveries_collection.json` (crear)

**Dependencias:** T6.01, T3.01 a T5.03.

**Resultado esperado:** Cada acción crítica registra usuario, fecha/hora, acción realizada y entidad afectada. El administrador puede consultar el log de auditoría. Todas las reglas de negocio RB-01 a RB-10 están validadas.

**Criterios de aceptación:** El administrador puede consultar el log de auditoría y ver quién hizo qué y cuándo. RB-01 a RB-10 están cubiertas por al menos una prueba cada una.

**Pruebas:** Realizar varias acciones en el sistema y verificar que aparecen en el log de auditoría. Ejecutar la colección de Postman de entregas/devoluciones. Ejecutar casos de prueba para cada regla de negocio.

---

## Fase 7: Frontend (React + Vite, cada pantalla conectada a su API) — 8 tareas

### T7.01 — Login y Register conectados a API de autenticación

**Descripción:** Páginas de inicio de sesión y registro de usuarios con formulario y validación básica, conectadas a los endpoints del backend.

**Archivos a crear:**
- `frontend/src/pages/Login.jsx` (crear)
- `frontend/src/pages/Register.jsx` (crear)

**Dependencias:** T3.01.

**Resultado esperado:** El usuario puede registrarse e iniciar sesión desde la interfaz; el token se almacena en el contexto de autenticación.

**Criterios de aceptación:** Login exitoso redirige al dashboard; login fallido muestra mensaje de error.

**Pruebas:** Probar registro y login completo desde el navegador.

---

### T7.02 — Dashboard por rol conectado a API

**Descripción:** Pantalla de inicio que muestra información relevante según el rol del usuario (préstamos activos para alumno, solicitudes pendientes para docente, entregas pendientes para encargado, reportes para administrador).

**Archivos a crear:**
- `frontend/src/pages/Dashboard.jsx` (crear)

**Dependencias:** T3.01, T7.01.

**Resultado esperado:** Cada rol ve un dashboard personalizado al iniciar sesión.

**Criterios de aceptación:** El dashboard muestra datos distintos según el rol autenticado.

**Pruebas:** Acceder al dashboard con cada rol y verificar el contenido mostrado.

---

### T7.03 — Inventario con filtros conectado a API

**Descripción:** Tabla o lista de recursos del inventario con filtros por categoría, estado y ubicación, conectada a la API del backend.

**Archivos a crear:**
- `frontend/src/pages/Inventory.jsx` (crear)
- `frontend/src/components/ResourceTable.jsx` (crear)

**Dependencias:** T4.01, T7.01.

**Resultado esperado:** Se puede ver el inventario completo y aplicar filtros para encontrar recursos disponibles.

**Criterios de aceptación:** Los filtros funcionan y la lista se actualiza sin recargar la página.

**Pruebas:** Probar cada filtro en la interfaz.

---

### T7.04 — Solicitud de préstamo (alumno) conectada a API

**Descripción:** Formulario para que el alumno seleccione recurso(s) disponible(s) y defina fecha estimada de devolución, conectado a la API de préstamos.

**Archivos a crear:**
- `frontend/src/pages/RequestLoan.jsx` (crear)

**Dependencias:** T7.03, T5.01.

**Resultado esperado:** El alumno puede crear una solicitud de préstamo que queda pendiente de autorización.

**Criterios de aceptación:** Solo se pueden seleccionar recursos disponibles; la fecha de devolución no puede ser anterior a la actual.

**Pruebas:** Probar creación de solicitud y validación de fecha.

---

### T7.05 — Autorización de préstamos (docente) conectada a API

**Descripción:** Lista de solicitudes pendientes de los alumnos del docente con botones para autorizar o rechazar, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/AuthorizeLoans.jsx` (crear)

**Dependencias:** T5.01, T7.01.

**Resultado esperado:** El docente puede revisar y autorizar/rechazar solicitudes de sus alumnos.

**Criterios de aceptación:** Al autorizar, la solicitud cambia de estado; al rechazar, se puede agregar motivo opcional.

**Pruebas:** Probar autorización y rechazo de solicitudes.

---

### T7.06 — Entregas/Devoluciones (encargado) conectada a API

**Descripción:** Interfaz para que el encargado confirme entregas físicas (préstamos autorizados) y recepciones (préstamos entregados), con registro de nota de condición, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/Deliveries.jsx` (crear)

**Dependencias:** T6.01, T7.01.

**Resultado esperado:** El encargado puede marcar préstamos como entregados y recibir recursos devueltos.

**Criterios de aceptación:** La entrega cambia el préstamo a "Entregado"; la recepción cambia a "Devuelto" y permite nota de condición.

**Pruebas:** Probar flujo completo de entrega y recepción.

---

### T7.07 — Administración de usuarios y catálogos (admin) conectada a API

**Descripción:** Interfaz para que el administrador gestione usuarios, categorías y estados de recursos, conectada a la API.

**Archivos a crear:**
- `frontend/src/pages/Admin.jsx` (crear)

**Dependencias:** T3.02, T4.01, T7.01.

**Resultado esperado:** El administrador puede crear, editar y desactivar usuarios; gestionar categorías y estados.

**Criterios de aceptación:** Todas las operaciones de administración funcionan desde la interfaz.

**Pruebas:** Probar CRUD de usuarios y catálogos como administrador.

---

### T7.08 — Servicio axios + contexto de autenticación + rutas protegidas por rol

**Descripción:** Configurar axios con base URL, interceptor para agregar token JWT automáticamente, contexto de React para manejar el estado de autenticación, y rutas protegidas que redirijan al login si no hay autenticación y restrinjan acceso según el rol.

**Archivos a crear:**
- `frontend/src/services/api.js` (crear)
- `frontend/src/context/AuthContext.jsx` (crear)
- `frontend/src/components/PrivateRoute.jsx` (crear)
- `frontend/src/App.jsx` (modificar)

**Dependencias:** T3.03, T7.01.

**Resultado esperado:** Todas las peticiones al backend incluyen el token JWT; el estado de autenticación persiste en la sesión del navegador; las rutas protegidas redirigen al login si no hay autenticación.

**Criterios de aceptación:** Al recargar la página, el usuario sigue autenticado; al cerrar sesión, se elimina el token. Las peticiones incluyen el header Authorization.

**Pruebas:** Verificar que las peticiones incluyen el header Authorization y que el logout funciona. Intentar acceder a URLs restringidas sin autenticación o con rol incorrecto.

---

## Fase 8: Integración y verificación final — 2 tareas

### T8.01 — Verificación de flujos completos end-to-end

**Descripción:** Probar el flujo completo desde el frontend: login como alumno → solicitar préstamo → login como docente → autorizar → login como encargado → entregar → recibir.

**Archivos a crear:** Ninguno (prueba manual o script de integración).

**Dependencias:** T7.01 a T7.08.

**Resultado esperado:** El flujo completo funciona sin interrupciones entre frontend y backend. Cada actor puede completar su parte del flujo y los estados se sincronizan correctamente.

**Criterios de aceptación:** El flujo completo funciona sin errores.

**Pruebas:** Ejecutar el flujo completo manualmente o con un script automatizado.

---

### T8.02 — Pruebas de seguridad y reglas de negocio (RB-01 a RB-10)

**Descripción:** Verificar que no se pueda acceder a endpoints protegidos sin autenticación ni con roles no autorizados. Validar todas las reglas de negocio del sistema.

**Archivos a crear:** Ninguno (colecciones de Postman existentes).

**Dependencias:** Todas las fases anteriores.

**Resultado esperado:** El sistema rechaza accesos no autorizados con los códigos de estado HTTP correctos. Todas las reglas de negocio RB-01 a RB-10 están aplicadas y probadas.

**Criterios de aceptación:** Ningún endpoint protegido es accesible sin token válido y rol adecuado. RB-01 a RB-10 están cubiertas por al menos una prueba cada una.

**Pruebas:** Probar endpoints protegidos con token faltante, token inválido y rol incorrecto. Ejecutar casos de prueba para cada regla de negocio.

---

## Resumen de fases y tareas

| Fase | Módulo | Tareas | Cantidad |
|------|--------|--------|----------|
| 1 | Configuración | T1.01 – T1.04 | 4 |
| 2 | Base de datos | T2.01 – T2.03 | 3 |
| 3 | Usuarios y autenticación | T3.01 – T3.04 | 4 |
| 4 | Inventario | T4.01 – T4.03 | 3 |
| 5 | Préstamos | T5.01 – T5.03 | 3 |
| 6 | Entregas/Devoluciones | T6.01 – T6.02 | 2 |
| 7 | Frontend | T7.01 – T7.08 | 8 |
| 8 | Integración y verificación | T8.01 – T8.02 | 2 |
| **Total** | | | **29 tareas** |

---

## Definition of Done (criterios generales)

Para que una tarea se considere terminada, debe cumplir:

1. El código está implementado y funciona en el entorno de desarrollo.
2. Se han realizado las pruebas indicadas en la tarea (Postman donde corresponda).
3. El código cumple con las reglas de negocio aplicables (RB-01 a RB-10).
4. Las rutas de la API están protegidas con autenticación JWT y autorización por rol cuando corresponda.
5. El frontend se comunica correctamente con el backend mediante la API REST real (no mocks).
6. No hay errores de consola en el navegador ni excepciones no controladas en el backend.

---

**Siguiente paso:** Ejecutar la Fase 1 (T1.01 a T1.04).
