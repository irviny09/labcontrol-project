# PLAN DE DESARROLLO — LabControl

**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.0  
**Fecha:** 9 de diciembre de 2026  
**Estado:** Plan aprobado para ejecución  
**Basado en:** docs/ANALISIS_PROBLEMA.md, docs/matriz_actores.md, docs/PROPUESTA_ARQUITECTURA.md, docs/PROPUESTA_STACK.md

---

## Fase 1: Configuración (proyecto y dependencias)

### T1.01 — Crear estructura de carpetas del repositorio

**Descripción:** Crear la estructura base de directorios para separar backend, frontend y documentación.

**Archivos a crear:**
- `backend/` (carpeta)
- `frontend/` (carpeta)
- `backend/src/` (carpeta)
- `backend/src/controllers/` (carpeta)
- `backend/src/services/` (carpeta)
- `backend/src/middleware/` (carpeta)
- `backend/src/routes/` (carpeta)
- `backend/src/prisma/` (carpeta)
- `frontend/src/` (carpeta)
- `frontend/src/components/` (carpeta)
- `frontend/src/pages/` (carpeta)
- `frontend/src/services/` (carpeta)
- `frontend/src/context/` (carpeta)

**Dependencias:** Ninguna.

**Resultado esperado:** Estructura de carpetas lista para iniciar los proyectos backend y frontend.

**Criterios de aceptación:** Se pueden listar las carpetas creadas y las rutas son correctas.

**Pruebas:** Verificación visual del árbol de directorios.

---

### T1.02 — Inicializar proyecto backend Node.js + Express

**Descripción:** Crear el archivo `package.json` del backend e instalar dependencias básicas (express, cors, dotenv, bcryptjs, jsonwebtoken, prisma, @prisma/client).

**Archivos a crear/modificar:**
- `backend/package.json` (crear)
- `backend/server.js` (crear, punto de entrada)

**Dependencias:** T1.01.

**Resultado esperado:** Proyecto de Node.js con Express inicializado y servidor básico respondiendo en un puerto (ej. 3000 o 5000).

**Criterios de aceptación:** Al ejecutar `node server.js`, el servidor inicia y responde a una petición GET en la ruta raíz.

**Pruebas:** Ejecutar el servidor y hacer una petición HTTP a la ruta raíz.

---

### T1.03 — Inicializar proyecto frontend React + Vite

**Descripción:** Crear el proyecto frontend con Vite y React, instalar dependencias básicas (react-router-dom, axios).

**Archivos a crear:**
- `frontend/package.json` (crear vía `npm create vite@latest frontend -- --template react`)
- `frontend/vite.config.js` (crear)

**Dependencias:** T1.01.

**Resultado esperado:** Proyecto de React + Vite que corre en modo desarrollo y muestra la página predeterminada de Vite.

**Criterios de aceptación:** `npm run dev` inicia el servidor de Vite y la aplicación carga en el navegador.

**Pruebas:** Ejecutar `npm run dev` y acceder a `http://localhost:5173`.

---

### T1.04 — Crear archivo .env.example y .gitignore

**Descripción:** Definir variables de entorno necesarias (puerto, URL de base de datos, secreto JWT) y archivos a excluir del control de versiones.

**Archivos a crear:**
- `backend/.env.example` (crear)
- `backend/.gitignore` (crear)
- `frontend/.gitignore` (crear)

**Dependencias:** T1.02, T1.03.

**Resultado esperado:** Los desarrolladores saben qué variables de entorno configurar y los archivos sensibles no se suben a GitHub.

**Criterios de aceptación:** El archivo `.env.example` contiene las claves `DATABASE_URL`, `JWT_SECRET`, `PORT`; `node_modules` y `.env` están en `.gitignore`.

**Pruebas:** Revisar contenido de los archivos.

---

### T1.05 — Crear docker-compose.yml para MySQL 8.0

**Descripción:** Configurar MySQL 8.0 en Docker expuesto en el puerto 3307 del host para evitar conflictos locales.

**Archivos a crear:**
- `docker-compose.yml` (en la raíz del repositorio)

**Dependencias:** T1.01.

**Resultado esperado:** Se puede levantar MySQL con `docker compose up` y conectarse desde el host en `localhost:3307`.

**Criterios de aceptación:** El contenedor de MySQL está corriendo y acepta conexiones en el puerto 3307.

**Pruebas:** Ejecutar `docker compose up -d` y conectar con un cliente MySQL al puerto 3307.

---

## Fase 2: Base de datos (modelo de datos y migraciones con Prisma)

### T2.01 — Instalar Prisma y configurar conexión a MySQL

**Descripción:** Instalar Prisma como dependencia de desarrollo y producción, inicializar Prisma con proveedor MySQL.

**Archivos a crear/modificar:**
- `backend/package.json` (modificar, agregar `prisma` y `@prisma/client`)
- `backend/prisma/schema.prisma` (crear, configuración inicial de datasource)

**Dependencias:** T1.02, T1.05.

**Resultado esperado:** Prisma está configurado y puede conectar a la base de datos MySQL en el puerto 3307.

**Criterios de aceptación:** `npx prisma --version` funciona y el archivo `schema.prisma` tiene el datasource de MySQL.

**Pruebas:** Ejecutar `npx prisma validate` sin errores.

---

### T2.02 — Definir schema.prisma (modelo de datos completo)

**Descripción:** Definir todos los modelos de datos: Usuario, Rol, Recurso, Categoría, EstadoRecurso, SolicitudPréstamo, Préstamo, LogAuditoría, con sus relaciones.

**Archivos a crear/modificar:**
- `backend/prisma/schema.prisma` (modificar, agregar todos los modelos y relaciones)

**Dependencias:** T2.01.

**Resultado esperado:** El esquema de base de datos refleja todos los requisitos del análisis (usuarios con roles, recursos con estados, préstamos con solicitudes y autorizaciones, log de auditoría).

**Criterios de aceptación:** `npx prisma validate` pasa sin errores y todos los modelos definidos están relacionados correctamente.

**Pruebas:** Validar el esquema con Prisma.

---

### T2.03 — Ejecutar migración inicial

**Descripción:** Crear y aplicar la primera migración de la base de datos en MySQL.

**Archivos a crear:**
- `backend/prisma/migrations/` (carpeta generada por Prisma)

**Dependencias:** T2.02.

**Resultado esperado:** La base de datos MySQL contiene todas las tablas definidas en el schema.

**Criterios de aceptación:** Se pueden consultar las tablas creadas en MySQL Workbench o cliente similar.

**Pruebas:** Consultar `SHOW TABLES` en MySQL y verificar que existan todas las tablas del schema.

---

### T2.04 — Crear seed de datos iniciales

**Descripción:** Poblar la base de datos con roles (Alumno, Docente, Encargado, Administrador), categorías de recursos, estados posibles y un usuario administrador inicial.

**Archivos a crear:**
- `backend/prisma/seed.js` (crear)

**Dependencias:** T2.03.

**Resultado esperado:** La base de datos tiene datos maestros para iniciar el sistema sin necesidad de crear todo manualmente desde la UI.

**Criterios de aceptación:** Al ejecutar el seed, se insertan los roles, categorías, estados y al menos un administrador.

**Pruebas:** Ejecutar `npx prisma db seed` y verificar los registros en la base de datos.

---

## Fase 3: Usuarios (registro, inicio de sesión con JWT y roles)

### T3.01 — Crear modelo de usuario y controlador de registro

**Descripción:** Implementar endpoint para crear usuarios con rol asignado, hasheando la contraseña con bcrypt.

**Archivos a crear/modificar:**
- `backend/src/controllers/authController.js` (crear)
- `backend/src/services/userService.js` (crear)
- `backend/src/routes/authRoutes.js` (crear)

**Dependencias:** T2.03, T1.02.

**Resultado esperado:** Se puede crear un nuevo usuario mediante POST a `/auth/register` con nombre, email, contraseña y rol. La contraseña se almacena hasheada.

**Criterios de aceptación:** El endpoint responde 201 al crear un usuario y 400 si el email ya existe o faltan campos.

**Pruebas:** Probar el endpoint con Postman (registro exitoso, email duplicado, campos faltantes).

---

### T3.02 — Crear controlador de login con generación de JWT

**Descripción:** Implementar endpoint de autenticación que valide credenciales y devuelva un token JWT con tiempo de expiración corto.

**Archivos a crear/modificar:**
- `backend/src/controllers/authController.js` (modificar, agregar login)
- `backend/src/services/authService.js` (crear)
- `backend/src/routes/authRoutes.js` (modificar, agregar ruta login)

**Dependencias:** T3.01.

**Resultado esperado:** POST a `/auth/login` con email y contraseña correctas devuelve un token JWT. Contraseña incorrecta devuelve 401.

**Criterios de aceptación:** El token JWT se puede decodificar y contiene el rol del usuario. La expiración es configurable (ej. 30 minutos).

**Pruebas:** Probar login con credenciales correctas e incorrectas; verificar expiración del token.

---

### T3.03 — Crear middleware de autenticación JWT

**Descripción:** Middleware que verifica el token JWT en el header `Authorization` y adjunta el usuario autenticado a `req.user`.

**Archivos a crear:**
- `backend/src/middleware/authMiddleware.js` (crear)

**Dependencias:** T3.02.

**Resultado esperado:** Las rutas protegidas rechazan peticiones sin token (401) y con token inválido o expirado (401/403).

**Criterios de aceptación:** Una petición a una ruta protegida sin token recibe 401. Con token válido, `req.user` contiene los datos del usuario.

**Pruebas:** Probar ruta protegida sin token, con token expirado y con token válido.

---

### T3.04 — Crear middleware de autorización por roles

**Descripción:** Middleware que restringe el acceso a rutas según el rol del usuario autenticado (alumno, docente, encargado, administrador).

**Archivos a crear:**
- `backend/src/middleware/roleMiddleware.js` (crear)

**Dependencias:** T3.03.

**Resultado esperado:** Un alumno no puede acceder a rutas de administrador (403); un docente no puede acceder a rutas exclusivas de encargado, etc.

**Criterios de aceptación:** Cada rol solo accede a las rutas permitidas según la matriz de actores.

**Pruebas:** Probar acceso de cada rol a rutas restringidas de otros roles.

---

### T3.05 — Crear rutas de usuarios (CRUD básico para administrador)

**Descripción:** Endpoints para listar, obtener, editar y desactivar usuarios (solo administrador).

**Archivos a crear/modificar:**
- `backend/src/controllers/userController.js` (crear)
- `backend/src/services/userService.js` (modificar)
- `backend/src/routes/userRoutes.js` (crear)

**Dependencias:** T3.03, T3.04.

**Resultado esperado:** El administrador puede ver la lista de usuarios, editar sus datos y desactivar cuentas sin eliminarlas físicamente.

**Criterios de aceptación:** CRUD de usuarios funciona con autenticación JWT y rol de administrador requerido.

**Pruebas:** Probar cada operación CRUD como administrador y verificar que otros roles reciban 403.


---

## Fase 4: Inventario / catálogo de equipos (CRUD, disponibilidad, equipos dañados)

### T4.01 — Crear modelo de recurso y controlador CRUD

**Descripción:** Implementar endpoints para crear, listar, obtener y editar recursos del inventario (nombre, categoría, marca, modelo, número de serie, estado, ubicación, fecha de adquisición).

**Archivos a crear/modificar:**
- `backend/src/controllers/resourceController.js` (crear)
- `backend/src/services/resourceService.js` (crear)
- `backend/src/routes/resourceRoutes.js` (crear)

**Dependencias:** T2.03, T3.03, T3.04.

**Resultado esperado:** Se pueden registrar nuevos recursos y consultar el inventario con los campos definidos en el análisis.

**Criterios de aceptación:** POST a `/resources` crea un recurso; GET a `/resources` devuelve la lista paginada o completa.

**Pruebas:** Probar creación y listado de recursos con Postman.

---

### T4.02 — Implementar filtros por categoría, estado y ubicación

**Descripción:** Agregar parámetros de consulta para filtrar recursos en el listado del inventario.

**Archivos a modificar:**
- `backend/src/controllers/resourceController.js` (modificar)
- `backend/src/services/resourceService.js` (modificar)

**Dependencias:** T4.01.

**Resultado esperado:** GET a `/resources?category=Laptop&status=Disponible&location=Lab1` devuelve solo los recursos que coincidan.

**Criterios de aceptación:** Los filtros funcionan individualmente y en combinación.

**Pruebas:** Probar cada filtro por separado y combinados con Postman.

---

### T4.03 — Implementar lógica de disponibilidad (solo recursos "Disponible" para préstamo)

**Descripción:** Marcar recursos como no disponibles para préstamo cuando su estado no sea "Disponible" (Prestado, Dañado, En mantenimiento, Dado de baja).

**Archivos a modificar:**
- `backend/src/services/resourceService.js` (modificar)

**Dependencias:** T4.01, T2.02.

**Resultado esperado:** Un recurso en estado "Prestado" no aparece como disponible para solicitar préstamo.

**Criterios de aceptación:** La consulta de disponibilidad respeta el estado del recurso según RB-01 y RB-04.

**Pruebas:** Crear un recurso en estado "Prestado" y verificar que no se pueda seleccionar para préstamo.

---

### T4.04 — Implementar cambio de estado a Dañado/En mantenimiento y restablecimiento

**Descripción:** Permitir al encargado marcar un recurso como Dañado o En mantenimiento, y al administrador restablecerlo a Disponible.

**Archivos a crear/modificar:**
- `backend/src/controllers/resourceController.js` (modificar, agregar endpoint de cambio de estado)
- `backend/src/services/resourceService.js` (modificar)

**Dependencias:** T4.01, T3.03, T3.04.

**Resultado esperado:** El encargado puede cambiar el estado de un recurso a Dañado/En mantenimiento; solo el administrador puede volverlo a Disponible o darlo de baja lógica.

**Criterios de aceptación:** Un recurso marcado como Dañado no se puede prestar hasta que un administrador lo restablezca.

**Pruebas:** Probar cambio de estado como encargado y como administrador; verificar restricciones.


---

## Fase 5: Préstamos (solicitud y autorización)

### T5.01 — Crear modelo de solicitud de préstamo y controlador de creación (alumno)

**Descripción:** Endpoint para que un alumno cree una solicitud de préstamo seleccionando recurso(s) disponible(s) y fecha estimada de devolución.

**Archivos a crear/modificar:**
- `backend/src/controllers/loanRequestController.js` (crear)
- `backend/src/services/loanRequestService.js` (crear)
- `backend/src/routes/loanRequestRoutes.js` (crear)

**Dependencias:** T4.01, T3.03.

**Resultado esperado:** Un alumno autenticado puede crear una solicitud de préstamo que queda en estado "Pendiente de autorización".

**Criterios de aceptación:** POST a `/loan-requests` crea la solicitud y la asocia al alumno autenticado.

**Pruebas:** Probar creación de solicitud como alumno y verificar que quede pendiente.

---

### T5.02 — Implementar validación de disponibilidad de recursos al solicitar

**Descripción:** Al crear la solicitud, verificar que el recurso esté en estado "Disponible" y no tenga ya un préstamo activo (RB-08).

**Archivos a modificar:**
- `backend/src/services/loanRequestService.js` (modificar)

**Dependencias:** T5.01, T4.03.

**Resultado esperado:** No se puede crear una solicitud para un recurso que ya esté prestado o no disponible.

**Criterios de aceptación:** El sistema rechaza la solicitud con error si el recurso no está disponible.

**Pruebas:** Intentar solicitar un recurso ya prestado; verificar rechazo.

---

### T5.03 — Crear controlador de autorización/rechazo por docente

**Descripción:** Endpoint para que un docente autorice o rechace solicitudes pendientes de sus alumnos (con motivo opcional al rechazar).

**Archivos a crear/modificar:**
- `backend/src/controllers/loanAuthorizationController.js` (crear)
- `backend/src/services/loanAuthorizationService.js` (crear)
- `backend/src/routes/loanAuthorizationRoutes.js` (crear)

**Dependencias:** T5.01, T3.03, T3.04.

**Resultado esperado:** Un docente puede ver solicitudes pendientes de sus alumnos y autorizarlas (pasan a "Autorizado") o rechazarlas (pasan a "Rechazado").

**Criterios de aceptación:** Solo el docente vinculado al alumno puede autorizar; otros roles reciben 403.

**Pruebas:** Probar autorización y rechazo como docente; verificar que otros roles no puedan hacerlo.

---

### T5.04 — Implementar regla RB-03 (alumno con préstamo vencido no puede solicitar)

**Descripción:** Antes de permitir una nueva solicitud, verificar que el alumno no tenga préstamos vencidos sin devolver.

**Archivos a modificar:**
- `backend/src/services/loanRequestService.js` (modificar)

**Dependencias:** T5.01.

**Resultado esperado:** Un alumno con préstamo(s) vencido(s) recibe error al intentar crear una nueva solicitud.

**Criterios de aceptación:** La creación de solicitud falla si el alumno tiene préstamos vencidos.

**Pruebas:** Crear un préstamo vencido para un alumno y verificar que no pueda solicitar otro recurso.

---

### T5.05 — Crear rutas y consultas de préstamos por usuario y estado

**Descripción:** Endpoints para consultar préstamos activos, pendientes, entregados, devueltos y vencidos, filtrados por usuario.

**Archivos a crear/modificar:**
- `backend/src/controllers/loanController.js` (crear)
- `backend/src/services/loanService.js` (crear)
- `backend/src/routes/loanRoutes.js` (crear)

**Dependencias:** T5.01, T5.03.

**Resultado esperado:** Cada rol puede consultar los préstamos según sus permisos (alumno: los suyos; docente: los de sus alumnos; encargado: pendientes de entrega/devolución; administrador: todos).

**Criterios de aceptación:** Las consultas devuelven solo los préstamos permitidos según el rol del usuario autenticado.

**Pruebas:** Probar consultas de préstamos desde cada rol y verificar filtrado correcto.



---

## Fase 6: Entregas y devoluciones (con historial de movimientos)

### T6.01 — Crear controlador de entrega física (encargado)

**Descripción:** Endpoint para que el encargado de laboratorio confirme la entrega de un préstamo autorizado, marcando el préstamo como "Entregado" y el recurso como "Prestado".

**Archivos a crear/modificar:**
- `backend/src/controllers/deliveryController.js` (crear)
- `backend/src/services/deliveryService.js` (crear)
- `backend/src/routes/deliveryRoutes.js` (crear)

**Dependencias:** T5.03, T4.01, T3.03, T3.04.

**Resultado esperado:** Solo el encargado puede marcar un préstamo autorizado como "Entregado" y cambiar el estado del recurso a "Prestado".

**Criterios de aceptación:** Un préstamo en estado "Autorizado" puede pasar a "Entregado" solo por el encargado; el recurso asociado pasa a "Prestado".

**Pruebas:** Probar entrega como encargado; verificar que no se pueda entregar un préstamo no autorizado.

---

### T6.02 — Crear controlador de recepción física (encargado)

**Descripción:** Endpoint para que el encargado confirme la recepción del recurso devuelto, marcando el préstamo como "Devuelto" y actualizando el estado del recurso (Disponible, Dañado o En mantenimiento).

**Archivos a crear/modificar:**
- `backend/src/controllers/returnController.js` (crear)
- `backend/src/services/returnService.js` (crear)
- `backend/src/routes/returnRoutes.js` (crear)

**Dependencias:** T6.01, T4.04.

**Resultado esperado:** Al recibir un recurso, el encargado puede registrar nota de condición y cambiar el estado del recurso. El préstamo pasa a "Devuelto".

**Criterios de aceptación:** Un préstamo "Entregado" puede pasar a "Devuelto"; el recurso se actualiza según la nota de condición.

**Pruebas:** Probar recepción de recurso en buen estado (pasa a Disponible) y en mal estado (pasa a Dañado/En mantenimiento).

---

### T6.03 — Implementar registro de nota de condición al recibir

**Descripción:** Campo opcional de notas al devolver un recurso para registrar daños, desgaste o observaciones.

**Archivos a modificar:**
- `backend/src/controllers/returnController.js` (modificar)
- `backend/src/services/returnService.js` (modificar)

**Dependencias:** T6.02.

**Resultado esperado:** Cada devolución puede incluir una nota de texto que se almacena con el movimiento.

**Criterios de aceptación:** La nota de condición se guarda y se puede consultar en el historial del préstamo.

**Pruebas:** Probar devolución con y sin nota de condición; verificar que se almacena.

---

### T6.04 — Crear historial de movimientos de recursos (log de auditoría)

**Descripción:** Registrar en el log de auditoría cada acción crítica: creación de préstamo, autorización, entrega, recepción, cambio de estado de recurso.

**Archivos a crear/modificar:**
- `backend/src/services/auditService.js` (crear)
- `backend/src/middleware/auditMiddleware.js` (crear)

**Dependencias:** T3.01 a T6.03 (todos los módulos que generan acciones críticas).

**Resultado esperado:** Cada acción crítica registra usuario, fecha/hora, acción realizada y entidad afectada.

**Criterios de aceptación:** El administrador puede consultar el log de auditoría y ver quién hizo qué y cuándo.

**Pruebas:** Realizar varias acciones en el sistema y verificar que aparecen en el log de auditoría.

---

## Fase 7: Frontend (interfaces y formularios en React)

### T7.01 — Crear componente de Login y registro

**Descripción:** Páginas de inicio de sesión y registro de usuarios con formulario y validación básica.

**Archivos a crear:**
- `frontend/src/pages/Login.jsx` (crear)
- `frontend/src/pages/Register.jsx` (crear)

**Dependencias:** T1.03, T3.01, T3.02.

**Resultado esperado:** El usuario puede iniciar sesión y registrarse; los errores de la API se muestran en la interfaz.

**Criterios de aceptación:** Login exitoso redirige al dashboard; login fallido muestra mensaje de error.

**Pruebas:** Probar login con credenciales válidas e inválidas.

---

### T7.02 — Crear componente de Dashboard por rol

**Descripción:** Pantalla de inicio que muestra información relevante según el rol del usuario (préstamos activos para alumno, solicitudes pendientes para docente, entregas pendientes para encargado, reportes para administrador).

**Archivos a crear:**
- `frontend/src/pages/Dashboard.jsx` (crear)

**Dependencias:** T7.01, T3.03.

**Resultado esperado:** Cada rol ve un dashboard personalizado al iniciar sesión.

**Criterios de aceptación:** El dashboard muestra datos distintos según el rol autenticado.

**Pruebas:** Acceder al dashboard con cada rol y verificar el contenido mostrado.

---

### T7.03 — Crear componente de Inventario (lista de recursos con filtros)

**Descripción:** Tabla o lista de recursos del inventario con filtros por categoría, estado y ubicación.

**Archivos a crear:**
- `frontend/src/pages/Inventory.jsx` (crear)
- `frontend/src/components/ResourceTable.jsx` (crear)

**Dependencias:** T4.01, T4.02, T7.01.

**Resultado esperado:** Se puede ver el inventario completo y aplicar filtros para encontrar recursos disponibles.

**Criterios de aceptación:** Los filtros funcionan y la lista se actualiza sin recargar la página.

**Pruebas:** Probar cada filtro en la interfaz.

---

### T7.04 — Crear componente de Solicitud de préstamo (alumno)

**Descripción:** Formulario para que el alumno seleccione recurso(s) disponible(s) y defina fecha estimada de devolución.

**Archivos a crear:**
- `frontend/src/pages/RequestLoan.jsx` (crear)

**Dependencias:** T7.03, T5.01.

**Resultado esperado:** El alumno puede crear una solicitud de préstamo que queda pendiente de autorización.

**Criterios de aceptación:** Solo se pueden seleccionar recursos disponibles; la fecha de devolución no puede ser anterior a la actual.

**Pruebas:** Probar creación de solicitud y validación de fecha.

---

### T7.05 — Crear componente de Autorización de préstamos (docente)

**Descripción:** Lista de solicitudes pendientes de los alumnos del docente con botones para autorizar o rechazar.

**Archivos a crear:**
- `frontend/src/pages/AuthorizeLoans.jsx` (crear)

**Dependencias:** T5.03, T7.01.

**Resultado esperado:** El docente puede revisar y autorizar/rechazar solicitudes de sus alumnos.

**Criterios de aceptación:** Al autorizar, la solicitud cambia de estado; al rechazar, se puede agregar motivo opcional.

**Pruebas:** Probar autorización y rechazo de solicitudes.

---

### T7.06 — Crear componente de Entregas/Devoluciones (encargado)

**Descripción:** Interfaz para que el encargado confirme entregas físicas (préstamos autorizados) y recepciones (préstamos entregados), con registro de nota de condición.

**Archivos a crear:**
- `frontend/src/pages/Deliveries.jsx` (crear)

**Dependencias:** T6.01, T6.02, T7.01.

**Resultado esperado:** El encargado puede marcar préstamos como entregados y recibir recursos devueltos.

**Criterios de aceptación:** La entrega cambia el préstamo a "Entregado"; la recepción cambia a "Devuelto" y permite nota de condición.

**Pruebas:** Probar flujo completo de entrega y recepción.

---

### T7.07 — Crear componente de Administración de usuarios y catálogos

**Descripción:** Interfaz para que el administrador gestione usuarios, categorías y estados de recursos.

**Archivos a crear:**
- `frontend/src/pages/Admin.jsx` (crear)

**Dependencias:** T3.05, T4.01, T7.01.

**Resultado esperado:** El administrador puede crear, editar y desactivar usuarios; gestionar categorías y estados.

**Criterios de aceptación:** Todas las operaciones de administración funcionan desde la interfaz.

**Pruebas:** Probar CRUD de usuarios y catálogos como administrador.

---

### T7.08 — Crear servicio de API (axios) y contexto de autenticación

**Descripción:** Configurar axios con base URL, interceptor para agregar token JWT automáticamente, y contexto de React para manejar el estado de autenticación.

**Archivos a crear:**
- `frontend/src/services/api.js` (crear)
- `frontend/src/context/AuthContext.jsx` (crear)

**Dependencias:** T1.03, T3.02, T3.03.

**Resultado esperado:** Todas las peticiones al backend incluyen el token JWT; el estado de autenticación persiste en la sesión del navegador.

**Criterios de aceptación:** Al recargar la página, el usuario sigue autenticado; al cerrar sesión, se elimina el token.

**Pruebas:** Verificar que las peticiones incluyen el header Authorization y que el logout funciona.


---

## Fase 8: Integración (comunicación frontend-backend)

### T8.01 — Conectar formularios de login/registro con API de autenticación

**Descripción:** Vincular los componentes de Login y Register con los endpoints del backend.

**Archivos a modificar:**
- `frontend/src/pages/Login.jsx` (modificar)
- `frontend/src/pages/Register.jsx` (modificar)

**Dependencias:** T7.01, T7.08, T3.01, T3.02.

**Resultado esperado:** El usuario puede registrarse e iniciar sesión desde la interfaz, y el token se almacena en el contexto de autenticación.

**Criterios de aceptación:** Login y registro funcionan end-to-end desde el navegador.

**Pruebas:** Probar registro y login completo desde el frontend.

---

### T8.02 — Conectar inventario con API de recursos (listado, filtros)

**Descripción:** Vincular el componente de Inventario con los endpoints de listado y filtrado de recursos.

**Archivos a modificar:**
- `frontend/src/pages/Inventory.jsx` (modificar)

**Dependencias:** T7.03, T4.01, T4.02.

**Resultado esperado:** La lista de recursos se carga desde el backend y los filtros se aplican mediante peticiones API.

**Criterios de aceptación:** El inventario muestra datos reales del backend y los filtros funcionan.

**Pruebas:** Probar carga y filtrado de recursos desde el frontend.

---

### T8.03 — Conectar solicitud de préstamo con API de préstamos

**Descripción:** Vincular el formulario de solicitud de préstamo con el endpoint de creación de solicitudes.

**Archivos a modificar:**
- `frontend/src/pages/RequestLoan.jsx` (modificar)

**Dependencias:** T7.04, T5.01.

**Resultado esperado:** El alumno puede crear una solicitud de préstamo desde la interfaz y recibir confirmación.

**Criterios de aceptación:** La solicitud se crea en el backend y aparece como pendiente.

**Pruebas:** Probar creación de solicitud desde el frontend y verificar en backend.

---

### T8.04 — Conectar autorización con API de docente

**Descripción:** Vincular el componente de autorización con los endpoints de aprobar/rechazar solicitudes.

**Archivos a modificar:**
- `frontend/src/pages/AuthorizeLoans.jsx` (modificar)

**Dependencias:** T7.05, T5.03.

**Resultado esperado:** El docente puede autorizar o rechazar solicitudes desde la interfaz.

**Criterios de aceptación:** Los cambios de estado se reflejan en el backend y en la interfaz.

**Pruebas:** Probar autorización y rechazo desde el frontend.

---

### T8.05 — Conectar entregas/devoluciones con API de encargado

**Descripción:** Vincular el componente de entregas/devoluciones con los endpoints del encargado.

**Archivos a modificar:**
- `frontend/src/pages/Deliveries.jsx` (modificar)

**Dependencias:** T7.06, T6.01, T6.02.

**Resultado esperado:** El encargado puede entregar y recibir recursos desde la interfaz.

**Criterios de aceptación:** Los estados de préstamo y recurso se actualizan correctamente en el backend.

**Pruebas:** Probar flujo completo de entrega y recepción desde el frontend.


---

### T8.06 — Manejo de errores y estados de carga en frontend

**Descripción:** Implementar indicadores de carga (spinners) y mensajes de error amigables en todas las peticiones API.

**Archivos a modificar:**
- `frontend/src/services/api.js` (modificar)
- Varios componentes de páginas (modificar)

**Dependencias:** T7.08, T8.01 a T8.05.

**Resultado esperado:** El usuario recibe retroalimentación visual cuando la aplicación está cargando datos o cuando ocurre un error.

**Criterios de aceptación:** Ninguna petición queda en silencio; siempre hay estado de carga o mensaje de error.

**Pruebas:** Probar con el backend detenido para verificar manejo de errores de red.

---

### T8.07 — Protección de rutas por rol en React Router

**Descripción:** Configurar rutas protegidas que redirijan al login si no hay autenticación, y que restrinjan acceso según el rol.

**Archivos a crear/modificar:**
- `frontend/src/App.jsx` (modificar)
- `frontend/src/components/PrivateRoute.jsx` (crear)

**Dependencias:** T7.08, T3.03, T3.04.

**Resultado esperado:** Un usuario no autenticado no puede acceder a páginas protegidas; un alumno no puede acceder a páginas de administrador, etc.

**Criterios de aceptación:** Las rutas están protegidas y el redireccionamiento funciona correctamente.

**Pruebas:** Intentar acceder directamente a URLs restringidas sin autenticación o con rol incorrecto.

---

## Fase 9: Pruebas (Postman y pruebas automatizadas)

### T9.01 — Crear colección de Postman para autenticación

**Descripción:** Colección de peticiones para probar registro, login, middleware de autenticación y autorización por roles.

**Archivos a crear:**
- `tests/postman/auth_collection.json` (crear)

**Dependencias:** T3.01 a T3.05.

**Resultado esperado:** Todas las peticiones de autenticación funcionan y devuelven los códigos de estado esperados.

**Criterios de aceptación:** Login exitoso devuelve token; login fallido devuelve 401; rutas protegidas sin token devuelven 401.

**Pruebas:** Ejecutar la colección en Postman y verificar respuestas.

---

### T9.02 — Crear colección de Postman para inventario

**Descripción:** Peticiones para probar CRUD de recursos, filtros y cambio de estados.

**Archivos a crear:**
- `tests/postman/inventory_collection.json` (crear)

**Dependencias:** T4.01 a T4.04.

**Resultado esperado:** Se pueden crear, listar, filtrar y cambiar estado de recursos desde Postman.

**Criterios de aceptación:** Todas las operaciones de inventario responden correctamente según el rol.

**Pruebas:** Ejecutar la colección y verificar cada endpoint.

---

### T9.03 — Crear colección de Postman para préstamos

**Descripción:** Peticiones para probar creación de solicitudes, autorización, rechazo y regla RB-03.

**Archivos a crear:**
- `tests/postman/loans_collection.json` (crear)

**Dependencias:** T5.01 a T5.05.

**Resultado esperado:** El flujo de préstamo (solicitud → autorización/rechazo) funciona correctamente.

**Criterios de aceptación:** Un alumno con préstamo vencido no puede crear nueva solicitud (RB-03).

**Pruebas:** Ejecutar la colección y probar escenarios de autorización y bloqueo por vencimiento.

---

### T9.04 — Crear colección de Postman para entregas/devoluciones

**Descripción:** Peticiones para probar entrega física, recepción física y registro de nota de condición.

**Archivos a crear:**
- `tests/postman/deliveries_collection.json` (crear)

**Dependencias:** T6.01 a T6.04.

**Resultado esperado:** El encargado puede entregar y recibir recursos; los estados se actualizan correctamente.

**Criterios de aceptación:** Un préstamo autorizado se puede entregar; un préstamo entregado se puede devolver con cambio de estado del recurso.

**Pruebas:** Ejecutar la colección y verificar estados de préstamo y recurso.

---

### T9.05 — Ejecutar pruebas de integración end-to-end (flujo completo)

**Descripción:** Probar el flujo completo desde el frontend: login como alumno → solicitar préstamo → login como docente → autorizar → login como encargado → entregar → recibir.

**Archivos a crear:** Ninguno (prueba manual o script de integración).

**Dependencias:** T8.01 a T8.07.

**Resultado esperado:** El flujo completo funciona sin interrupciones entre frontend y backend.

**Criterios de aceptación:** Cada actor puede completar su parte del flujo y los estados se sincronizan correctamente.

**Pruebas:** Ejecutar el flujo completo manualmente o con un script automatizado.

---

### T9.06 — Pruebas de reglas de negocio (RB-01 a RB-10)

**Descripción:** Verificar que todas las reglas de negocio definidas en el análisis se cumplan en el sistema.

**Archivos a crear:** Ninguno (casos de prueba documentados).

**Dependencias:** Todas las tareas anteriores.

**Resultado esperado:** Cada regla de negocio se valida y el sistema la aplica correctamente.

**Criterios de aceptación:** RB-01 a RB-10 están cubiertas por al menos una prueba cada una.

**Pruebas:** Ejecutar casos de prueba para cada regla de negocio.

---

### T9.07 — Pruebas de seguridad (acceso sin token, rol incorrecto)

**Descripción:** Verificar que no se pueda acceder a endpoints protegidos sin autenticación ni con roles no autorizados.

**Archivos a crear:** Ninguno.

**Dependencias:** T3.03, T3.04.

**Resultado esperado:** El sistema rechaza accesos no autorizados con los códigos de estado HTTP correctos.

**Criterios de aceptación:** Ningún endpoint protegido es accesible sin token válido y rol adecuado.

**Pruebas:** Probar endpoints protegidos con token faltante, token inválido y rol incorrecto.


---

## Resumen de fases y tareas

| Fase | Módulo | Tareas | Dependencias principales |
|------|--------|--------|--------------------------|
| 1 | Configuración | T1.01 – T1.05 | — |
| 2 | Base de datos | T2.01 – T2.04 | Fase 1 |
| 3 | Usuarios | T3.01 – T3.05 | Fase 2 |
| 4 | Inventario | T4.01 – T4.04 | Fase 2, Fase 3 |
| 5 | Préstamos | T5.01 – T5.05 | Fase 3, Fase 4 |
| 6 | Entregas/Devoluciones | T6.01 – T6.04 | Fase 3, Fase 4, Fase 5 |
| 7 | Frontend | T7.01 – T7.08 | Fase 3, Fase 4, Fase 5, Fase 6 |
| 8 | Integración | T8.01 – T8.07 | Fase 7 |
| 9 | Pruebas | T9.01 – T9.07 | Todas las fases anteriores |

Total: **47 tareas** en 9 fases.

---

## Criterios generales de definición de "listo" (Definition of Done)

Para que una tarea se considere terminada, debe cumplir:

1. El código está implementado y funciona en el entorno de desarrollo.
2. Se han realizado las pruebas indicadas en la tarea.
3. El código cumple con las reglas de negocio aplicables (RB-01 a RB-10).
4. Las rutas de la API están protegidas con autenticación JWT y autorización por rol cuando corresponda.
5. El frontend se comunica correctamente con el backend mediante la API REST.
6. No hay errores de consola en el navegador ni excepciones no controladas en el backend.

---

**Siguiente paso:** Una vez apruebes este plan, se puede iniciar la ejecución de la Fase 1 (T1.01 a T1.05).

