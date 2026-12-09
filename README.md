# LabControl

**Integrantes:** Irvin Márquez · Antonio Mauricio Dominguez Torres
**Materia:** Desarrollo de aplicaciones para Internet Avanzado III — M. en C. Rogelio Reyes Reyes

Aplicación web para administrar el **inventario** de los laboratorios universitarios y controlar el **préstamo** de laptops, proyectores, cables, herramientas y otros recursos.

Proyecto integrador — *Desarrollo de aplicaciones para Internet Avanzado III* — Universidad Bancaria de México.

| Capa | Tecnología |
|---|---|
| Backend | Node.js + Express (monolito modular en capas: rutas → controladores → servicios → Prisma) |
| Base de datos | MySQL 8.0 en Docker |
| ORM | Prisma 6 |
| Frontend | React 19 + Vite + React Router + Axios |
| Seguridad | JWT + bcrypt + autorización por rol |
| Pruebas | Jest + Supertest, Postman/Newman y Playwright (E2E) |

---

## 1. Requisitos

- **Node.js** 20 o superior (`node -v`)
- **Docker Desktop** abierto y con el motor corriendo (*Engine running*)
- **Git**
- Opcional: **Postman**, para importar las colecciones de `tests/postman/`

## 2. Instalación y ejecución (Windows / PowerShell)

### 2.1 Levantar la base de datos
Desde la carpeta raíz del proyecto:
```powershell
docker compose up -d
docker ps          # debe aparecer "labcontrol-mysql" con estado (healthy)
```
MySQL queda en `localhost:3307`, con usuario `root` y contraseña `labcontrol_root`.

### 2.2 Backend
```powershell
cd backend
copy .env.example .env
npm install
npx prisma migrate dev --name init   # crea las tablas (la primera vez)
npx prisma db seed                    # carga datos de prueba
npm run dev                           # http://localhost:3000
```
Para comprobarlo, abre `http://localhost:3000/api/health`.

### 2.3 Frontend
En **otra terminal**:
```powershell
cd frontend
npm install
npm run dev                           # http://localhost:5173
```

### 2.4 Usuarios de prueba (creados por el seed)
Todos tienen la contraseña **`Lab12345`**.

| Rol | Email |
|---|---|
| Administrador | admin@labcontrol.edu |
| Encargado de laboratorio | encargado@labcontrol.edu |
| Docente | docente1@labcontrol.edu · docente2@labcontrol.edu |
| Alumno (de docente1) | alumno1@labcontrol.edu |
| Alumno (de docente2) | alumno2@labcontrol.edu |

## 3. Flujo principal
1. El **alumno** solicita uno o varios equipos disponibles y queda en *Pendiente*.
2. Su **docente** asignado autoriza o rechaza la solicitud.
3. El **encargado** registra la entrega; los equipos pasan a *Prestado*.
4. El **encargado** registra la devolución e indica la condición de cada equipo (*Disponible*, *Dañado* o *En mantenimiento*).
5. El **administrador** gestiona usuarios, categorías e inventario, y consulta los préstamos y el log de auditoría.

Si un docente solicita equipos, su solicitud se autoriza automáticamente cuando hay disponibilidad.

## 4. Reglas de negocio implementadas
| Regla | Descripción |
|---|---|
| RB-01 / RB-04 | Solo se solicitan recursos *Disponibles* (no prestados, dañados, en mantenimiento ni dados de baja). |
| RB-02 | La solicitud de un alumno requiere la autorización de su docente. |
| RB-03 | Un alumno con préstamos vencidos no puede hacer nuevas solicitudes. |
| RB-05 | Solo el encargado registra entregas y devoluciones. |
| RB-06 | Un equipo devuelto como dañado o en mantenimiento queda bloqueado hasta que el administrador lo restablezca. |
| RB-07 | La fecha de devolución no puede ser anterior a la entrega. |
| RB-08 | Un recurso solo puede tener un préstamo activo. |
| RB-09 | Solo el administrador da de baja o reactiva recursos. |
| RB-10 | Los préstamos vencidos se detectan automáticamente por fecha. |

## 5. API REST (resumen)
Base: `http://localhost:3000/api`. Todas las rutas, excepto las de `auth`, requieren el header `Authorization: Bearer <token>`.

| Método | Ruta | Rol |
|---|---|---|
| POST | `/auth/register` · `/auth/login` | Público |
| GET | `/auth/me` | Autenticado |
| GET/POST/PUT/PATCH | `/usuarios`, `/usuarios/:id`, `/usuarios/:id/activo` | Administrador |
| GET · POST/PUT/DELETE | `/categorias` | Todos · Administrador |
| GET | `/recursos?categoriaId=&estado=&ubicacion=&q=&disponibles=true` | Todos |
| POST · PUT | `/recursos` · `/recursos/:id` | Administrador · Admin/Encargado |
| PATCH | `/recursos/:id/estado` | Administrador / Encargado |
| GET | `/prestamos?estado=&ambito=` · `/prestamos/:id` | Según rol |
| POST | `/prestamos` | Alumno / Docente |
| PATCH | `/prestamos/:id/cancelar` | Solicitante |
| PATCH | `/prestamos/:id/autorizar` · `/rechazar` | Docente asignado |
| PATCH | `/prestamos/:id/entregar` · `/devolver` | Encargado |
| GET | `/dashboard` | Autenticado |
| GET | `/auditoria` | Administrador |

## 6. Pruebas
```powershell
# Pruebas automatizadas del backend (con la BD levantada y el seed ejecutado)
cd backend
npm test
```
- **Postman:** importa los archivos de `tests/postman/`, que son 4 colecciones con tests automáticos. Ejecuta cada una con *Run collection*.
- **E2E (opcional):** `pip install playwright`, `python -m playwright install chromium` y luego `python tests/e2e/flujo_e2e.py`, con el backend y el frontend corriendo.

## 7. Estructura
```
labcontrol/
├── docker-compose.yml        MySQL 8.0 (puerto 3307)
├── backend/
│   ├── prisma/               schema.prisma, migraciones y seed
│   ├── src/
│   │   ├── config/           variables de entorno y cliente Prisma
│   │   ├── middleware/       JWT, roles, errores
│   │   ├── routes/           endpoints por módulo
│   │   ├── controllers/      capa HTTP
│   │   ├── services/         lógica y reglas de negocio
│   │   └── app.js            configuración de Express
│   ├── tests/                Jest + Supertest
│   └── server.js
├── frontend/src/
│   ├── pages/                pantallas por rol
│   ├── components/           tabla, tarjetas, modal, rutas protegidas
│   ├── context/              AuthContext (sesión)
│   └── services/api.js       Axios + token JWT
├── tests/postman/            colecciones de Postman
├── tests/e2e/                prueba de navegador (Playwright)
└── docs/                     análisis, actores, arquitectura, stack, plan, informes
```

## 8. ¿Qué problema resuelve Docker aquí?
Docker levanta **MySQL 8.0 idéntico en cualquier computadora** con un solo comando, sin instalarlo ni configurarlo a mano. La configuración vive en `docker-compose.yml`, dentro del repositorio, así que cualquier integrante obtiene la misma versión, el mismo puerto y la misma base. El volumen `labcontrol_data` conserva los datos aunque el contenedor se detenga.

No se usa Kubernetes: es un monolito con una sola base de datos, y no hay varios servicios que orquestar ni escalar (ver `docs/PROPUESTA_ARQUITECTURA.md`).

## 9. Solución de problemas
| Problema | Solución |
|---|---|
| `Can't reach database server at localhost:3307` | Abre Docker Desktop y ejecuta `docker compose up -d`. Espera unos 20 s a que el estado sea *healthy*. |
| `Falta la variable de entorno DATABASE_URL` | No existe `backend/.env`: ejecuta `copy .env.example .env`. |
| El frontend dice *No se pudo conectar con el servidor* | El backend no está corriendo (`npm run dev` en `backend`). |
| Quiero empezar con la base vacía | `docker compose down -v`, luego `docker compose up -d`, `npx prisma migrate dev` y `npx prisma db seed`. |

## 10. Documentación del proyecto
- `docs/ANALISIS_PROBLEMA.md`: requerimientos, reglas de negocio y alcance
- `docs/matriz_actores.md`: actores, permisos y decisiones de gobernanza
- `docs/PROPUESTA_ARQUITECTURA.md`: alternativas, diagrama y decisión
- `docs/PROPUESTA_STACK.md`: tecnologías y justificación
- `docs/PLAN_DESARROLLO.md`: tareas, dependencias y criterios
- `docs/informes/`: informes de ejecución por tarea y resultados de pruebas
