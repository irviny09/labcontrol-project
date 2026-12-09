# PROPUESTA DE STACK TECNOLÓGICO — LabControl

**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.0  
**Fecha:** 9 de diciembre de 2026  
**Autor:** Arquitecto de Software  
**Estado:** Propuesta para revisión  
**Basado en:** docs/ANALISIS_PROBLEMA.md, docs/matriz_actores.md, docs/PROPUESTA_ARQUITECTURA.md

---

## 1. Contexto y restricciones del entorno

La arquitectura aprobada es **monolítica modular** con:

- **Backend organizado en capas:** rutas/controladores → servicios → acceso a datos.
- **Frontend separado (SPA)** que consume una API REST.
- **Base de datos relacional única** con transacciones ACID.
- **Autenticación y autorización mediante JWT.**
- **Sin Kubernetes.** Docker solo como opción para la base de datos.

**Restricciones del entorno del equipo:**
- MySQL 8.0 ya instalado en Windows.
- Node.js ya instalado en Windows.
- Visual Studio Code ya instalado en Windows.
- Equipo de máximo dos personas con tiempo limitado de desarrollo.

---

## 2. Evaluación de tecnologías

### 2.1 Backend

#### Opción A — Node.js con Express

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Servidor de aplicaciones que expone la API REST, gestiona rutas, autenticación JWT y conecta con la base de datos. |
| **Ventajas** | Lenguaje único (JavaScript/TypeScript) en frontend y backend; gran ecosistema de paquetes (npm); rápido para prototipar; bajo consumo de recursos; ampliamente documentado. |
| **Desventajas** | Menos opinado que NestJS (requiere más decisiones de arquitectura por el equipo); no tiene estructura impuesta para capas (riesgo de desorden si no se disciplina); monohilo para CPU intensivo (no aplica a LabControl, que es I/O bound). |
| **Justificación** | Se ajusta al entorno ya instalado (Node.js en Windows); permite usar JavaScript/TypeScript en todo el stack; es rápido de desarrollar para un equipo pequeño; suficientemente robusto para el volumen esperado (2,000 usuarios, 10,000 préstamos). |

#### Opción B — Node.js con NestJS

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Framework sobre Node.js que impone arquitectura modular, controladores, servicios y módulos bien definidos. |
| **Ventajas** | Estructura impuesta que favorece la arquitectura monolítica modular aprobada; inyección de dependencias nativa; fácil de mantener y escalar internamente; integrado con TypeScript; buen ecosistema de librerías oficiales. |
| **Desventajas** | Curva de aprendizaje ligeramente más alta que Express puro; más configuración inicial. |
| **Justificación** | Es la opción más alineada con la arquitectura aprobada (capas claras, módulos funcionales delimitados); sin embargo, Express es más sencillo para un equipo de dos personas con tiempo limitado y Node.js ya instalado. |

#### Opción C — Spring Boot (Java)

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Framework Java para aplicaciones empresariales con servidor embebido, seguridad (Spring Security), acceso a datos (Spring Data JPA) y API REST. |
| **Ventajas** | Muy maduro, excelente para transacciones ACID, fuerte tipado, gran ecosistema empresarial, Spring Security robusto para JWT y roles. |
| **Desventajas** | Java no está instalado en el entorno del equipo; curva de aprendizaje más alta si el equipo no conoce Java; mayor consumo de memoria; más verboso para un MVP pequeño. |
| **Justificación** | No se recomienda porque el equipo ya tiene Node.js instalado y no tiene Java configurado; añadiría tiempo de configuración y aprendizaje innecesario para el alcance del MVP. |

**Decisión del equipo:** Node.js con Express (o NestJS si se prefiere más estructura), dado que ya está instalado en el entorno de desarrollo.

---

### 2.2 Persistencia (Base de datos relacional)

#### Opción A — MySQL 8.0

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Almacenamiento persistente de usuarios, recursos, préstamos, solicitudes, log de auditoría y catálogos. |
| **Ventajas** | Ya instalado en el entorno del equipo; ampliamente usado; buen rendimiento para lecturas y escrituras transaccionales; soporte de transacciones ACID con InnoDB; fácil de administrar en Windows. |
| **Desventajas** | Algunas funciones avanzadas (JSON, índices espaciales) son más limitadas que en PostgreSQL; administración de usuarios y permisos menos granular que en PostgreSQL. |
| **Justificación** | Es la opción práctica porque ya está instalada; cumple con RNF-02 (rendimiento <2 segundos) y RNF-04 (integridad de datos mediante transacciones ACID); suficiente para 5,000 recursos y 10,000 préstamos. |

#### Opción B — PostgreSQL

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Almacenamiento persistente relacional con soporte avanzado de tipos de datos, índices y integridad. |
| **Ventajas** | Muy robusto, excelente soporte de consultas complejas, integridad referencial estricta, extensible. |
| **Desventajas** | No está instalado en el entorno del equipo; requeriría instalación y configuración adicional en Windows; curva de aprendizaje si el equipo solo conoce MySQL. |
| **Justificación** | Es una excelente base de datos, pero no justifica el esfuerzo de instalación y configuración cuando MySQL 8.0 ya está disponible y cumple los requisitos del MVP. |

**Decisión del equipo:** MySQL 8.0 (ya instalado en el entorno).

---

### 2.3 ORM / Capa de acceso a datos

#### Opción A — Prisma (para Node.js)

| Aspecto | Descripción |
|---------|-------------|
| **Función** | ORM moderno para Node.js y TypeScript que mapea modelos de datos a tablas de base de datos, genera cliente tipado y gestiona migraciones. |
| **Ventajas** | Modelo de datos declarativo (schema.prisma); cliente generado con autocompletado y tipos TypeScript; migraciones automáticas; fácil de aprender; buen soporte para MySQL; integrado con Visual Studio Code mediante extensión. |
| **Desventajas** | Menos flexible que SQL crudo para consultas muy complejas; dependencia de una herramienta externa para generar el cliente; versión gratuita tiene algunas limitaciones en funciones avanzadas. |
| **Justificación** | Se ajusta perfectamente a Node.js + MySQL; acelera el desarrollo al tipar automáticamente las consultas; facilita el mantenimiento del esquema; la extensión para VS Code mejora la productividad en Windows. |

#### Opción B — Spring Data JPA (para Java/Spring Boot)

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Capa de acceso a datos para el ecosistema Spring/Java basada en JPA/Hibernate. |
| **Ventajas** | Muy maduro, repositorios automáticos, soporte transaccional declarativo, excelente para aplicaciones empresariales Java. |
| **Desventajas** | Requiere Java y Spring Boot (no están en el entorno); configuración más verbosa; curva de aprendizaje si el equipo no conoce Java. |
| **Justificación** | No aplica porque el backend se construirá con Node.js, no con Java. |

**Decisión del equipo:** Prisma, por su integración con Node.js, TypeScript, MySQL y Visual Studio Code.

---

### 2.4 Frontend (SPA)

#### Opción A — React

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Biblioteca de JavaScript para construir interfaces de usuario componentes, consumir la API REST del backend y gestionar el estado de la aplicación. |
| **Ventajas** | Gran ecosistema, mucha documentación, componentes reutilizables, comunidad activa, fácil de encontrar soporte, compatible con Visual Studio Code. |
| **Desventajas** | Requiere decisiones adicionales (enrutamiento, manejo de estado, estilo); versión de JavaScript puro puede volverse desordenada si no se usa TypeScript. |
| **Justificación** | Es la opción más popular y con más recursos de aprendizaje; se integra bien con Node.js en el mismo lenguaje (JavaScript/TypeScript); suficiente para las cuatro pantallas de roles (Alumno, Docente, Encargado, Administrador). |

#### Opción B — Vue.js

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Framework progresivo de JavaScript para interfaces de usuario. |
| **Ventajas** | Curva de aprendizaje suave, buena documentación, fácil de integrar, componentes sencillos. |
| **Desventajas** | Comunidad más pequeña que React en el mercado laboral; menos recursos en español para problemas avanzados. |
| **Justificación** | Es válida, pero React tiene más ecosistema y soporte para un equipo pequeño que necesita resolver rápido. |

#### Opción C — JavaScript vanilla (sin framework)

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Páginas web con JavaScript nativo que consumen la API REST mediante fetch/XMLHttpRequest. |
| **Ventajas** | Sin dependencias de framework, cero configuración, control total. |
| **Desventajas** | Mayor esfuerzo para manejar estado, enrutamiento y componentes reutilizables; código más verboso y difícil de mantener a medida que crece la interfaz. |
| **Justificación** | No se recomienda para el MVP porque requiere más código manual para funciones básicas (enrutamiento, manejo de formularios, estado). |

**Decisión del equipo:** React (con JavaScript o TypeScript), por su ecosistema, documentación y compatibilidad con el entorno Node.js.


---

### 2.5 Seguridad — Autenticación y autorización JWT

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Autenticar usuarios (Alumno, Docente, Encargado, Administrador) y autorizar el acceso a endpoints según el rol, usando tokens JWT (JSON Web Tokens). |
| **Ventajas** | Stateless (no requiere almacenar sesiones en el servidor); fácil de escalar; estándar de industria; funciona bien con SPA (el token se almacena en el cliente y se envía en el header Authorization); compatible con Node.js mediante librerías como jsonwebtoken o passport. |
| **Desventajas** | Los tokens no se pueden revocar fácilmente antes de expirar (requiere lista negra o tiempos cortos de expiración); si la clave privada se compromete, todos los tokens son vulnerables. |
| **Justificación** | Cumple RNF-03 (seguridad, sesiones que caducan por inactividad); adecuado para una arquitectura monolítica con frontend SPA separado; simple de implementar con Node.js; permite controlar el acceso por rol (RB-01 a RB-10). |

**Decisión del equipo:** JWT con tiempo de expiración corto (ej. 30 minutos, acorde a RNF-03) y refresh token opcional si se requiere.

---

### 2.6 Infraestructura — Docker y Kubernetes

#### Docker

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Contenerización de la base de datos (MySQL 8.0) para facilitar el despliegue y evitar conflictos de versiones en el entorno de desarrollo. |
| **Ventajas** | Aislamiento de la base de datos; fácil de iniciar y detener; reproducible en cualquier máquina; no afecta al sistema host. |
| **Desventajas** | Añade una capa de abstracción que el equipo debe aprender; consumo adicional de recursos en Windows (WSL2 o Docker Desktop). |
| **Justificación** | Se justifica solo para la base de datos, según la decisión del equipo (Docker solo para BD). El backend y frontend pueden ejecutarse nativamente en Windows con Node.js ya instalado. |

#### Kubernetes

| Aspecto | Descripción |
|---------|-------------|
| **Función** | Orquestador de contenedores para despliegue, escalado y gestión de servicios distribuidos. |
| **Ventajas** | Escalado automático, autocuración, despliegues progresivos. |
| **Desventajas** | Muy alta complejidad operativa; requiere aprendizaje significativo; sobre-dimensionado para un MVP de dos personas; consume recursos innecesarios. |
| **Justificación** | **Se descarta.** El equipo decidió explícitamente no usar Kubernetes; la infraestructura esperada es un solo servidor y una base de datos. |

**Decisión del equipo:** Docker solo para la base de datos (opcional). No Kubernetes.


---

## 3. Propuesta final de stack tecnológico

| Capa | Tecnología seleccionada | Función | Justificación principal |
|------|------------------------|---------|-------------------------|
| **Backend** | Node.js + Express | Servidor API REST, rutas, controladores, lógica de negocio | Ya instalado; rápido desarrollo; JavaScript en todo el stack; suficiente para 2,000 usuarios |
| **Persistencia** | MySQL 8.0 | Base de datos relacional única | Ya instalado; transacciones ACID; cumple RNF-02 y RNF-04 |
| **ORM / Acceso a datos** | Prisma | Mapeo objeto-relacional, migraciones, cliente tipado | Integración con Node.js + MySQL + TypeScript; extensión para VS Code |
| **Frontend** | React (JavaScript/TypeScript) | SPA que consume API REST; interfaz para los 4 roles | Gran ecosistema; documentación abundante; compatible con Node.js |
| **Seguridad** | JWT (JSON Web Tokens) | Autenticación y autorización por rol | Stateless; estándar; simple con Node.js; sesiones con expiración (RNF-03) |
| **Infraestructura** | Docker (solo MySQL) | Contenedor de base de datos | Aislamiento de la BD; sin afectar el host; decisión del equipo |
| **Descartado** | Kubernetes | Orquestación de contenedores | Complejidad innecesaria para el volumen esperado; decisión del equipo |

---

## 4. Integración de tecnologías

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Navegador Web)                  │
│  ┌─────────────┐                                            │
│  │   React SPA │── HTTP/REST + JSON ──►                     │
│  │  (Login,    │          API Endpoints                      │
│  │   Solicitud,│                                             │
│  │   Entrega,  │                                             │
│  │   Admin)    │                                             │
│  └─────────────┘                                            │
└─────────────────────────────────────────────────────────────┘
                               │
                               ▼ (HTTP + JWT en header)
┌─────────────────────────────────────────────────────────────┐
│              BACKEND MONOLÍTICO (Node.js + Express)        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐    │
│  │  Rutas /    │  │ Servicios   │  │ Prisma Client   │    │
│  │ Controladores│→│ de negocio  │→│ (consultas SQL) │    │
│  └─────────────┘  └─────────────┘  └─────────────────┘    │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────┐                                               │
│  │ Middleware  │──► Validación JWT y roles (RB-01 a RB-10)   │
│  │ de Auth JWT │                                               │
│  └─────────────┘                                               │
└─────────────────────────────────────────────────────────────┘
                               │
                               ▼ (SQL / TCP)
┌─────────────────────────────────────────────────────────────┐
│             BASE DE DATOS (MySQL 8.0)                       │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐  │
│  │  Usuarios   │   Recursos  │  Préstamos  │ Log Auditoría │  │
│  │  Solicitudes│  Categorías │  Autenticación│ Equipos dañ.│  │
│  └─────────────┴─────────────┴─────────────┴─────────────┘  │
│                                                               │
│  [Opcional: Docker contenedor para MySQL 8.0]                 │
└─────────────────────────────────────────────────────────────┘
```

### Flujo de integración

1. **El usuario accede** a la SPA de React en el navegador.
2. **La SPA envía peticiones HTTP/REST** al backend de Node.js + Express.
3. **El middleware de JWT** valida el token y el rol del usuario antes de permitir el acceso a los endpoints (cumple RB-01 a RB-10).
4. **Los controladores** reciben la petición y delegan a los servicios de negocio correspondientes (Usuarios, Inventario, Préstamos, etc.).
5. **Los servicios** aplican las reglas de negocio y utilizan Prisma Client para consultar o escribir en la base de datos MySQL 8.0 dentro de transacciones ACID cuando es necesario.
6. **MySQL 8.0** responde con los datos, y Prisma los devuelve tipados al servicio.
7. **El backend responde con JSON** a la SPA, que actualiza la interfaz.

---

## 5. Consideraciones del entorno de desarrollo

| Elemento | Estado en el equipo | Acción requerida |
|----------|---------------------|------------------|
| MySQL 8.0 | ✅ Instalado | Configurar base de datos `labcontrol` y usuario de acceso |
| Node.js | ✅ Instalado | Inicializar proyecto con `npm init` o `npx create-react-app` para frontend y `npm init` para backend |
| Visual Studio Code | ✅ Instalado | Instalar extensiones: Prisma, React snippets, ES7+ React/Redux/React-Native snippets |
| Docker | ❓ Pendiente | Instalar solo si se decide contenerizar MySQL |
| Kubernetes | ❌ Descartado | No se instalará |

---

## 6. Próximos pasos tras la aprobación del stack

1. Configurar el repositorio y estructura de carpetas (backend y frontend separados).
2. Definir el esquema de Prisma (`schema.prisma`) basado en el modelo de datos (Entidad-Relación).
3. Implementar la autenticación JWT y los middleware de autorización por rol.
4. Desarrollar los módulos de backend según la arquitectura monolítica modular aprobada.
5. Desarrollar la SPA de React consumiendo los endpoints REST.
6. Probar integración backend-frontend y transacciones ACID en MySQL.

> Archivo generado y guardado en `docs/PROPUESTA_STACK.md`. Quedo a la espera de tu autorización para continuar con el diseño del modelo de datos (Entidad-Relación).

---

## 7. Stack aprobado (ajustes del equipo)

### 7.1 Ajustes aprobados por el equipo

| # | Ajuste | Decisión | Justificación |
|---|--------|----------|---------------|
| 1 | Base de datos MySQL 8.0 | **Docker con docker-compose.yml**, puerto **3307** en el host | MySQL no está instalado como servidor en el equipo. Docker permite levantar MySQL sin instalarlo manualmente, ofrece un entorno reproducible y fácil de iniciar en cualquier máquina. El puerto 3307 evita conflictos con cualquier instalación local de MySQL. |
| 2 | Kubernetes | **No se usará** | Sobre-dimensionado para el volumen esperado y el equipo (máximo dos personas). Agregaría complejidad operativa sin beneficio real. |
| 3 | Lenguaje de programación | **JavaScript** (no TypeScript) tanto en backend como en frontend | Reduce la complejidad de configuración y aprendizaje; el equipo puede avanzar más rápido sin manejar tipos ni procesos de compilación adicionales. |
| 4 | Frontend | **React + Vite** | Vite ofrece un desarrollo más rápido, builds optimizados y una experiencia de inicio más ligera que Create React App. Se integra naturalmente con JavaScript. |
| 5 | Seguridad de credenciales | **bcrypt** para cifrar contraseñas; archivo **.env** para credenciales (no se sube a GitHub) | bcrypt protege las contraseñas en la base de datos. El archivo .env centraliza secretos (URI de BD, JWT secret, puertos) y se excluye del control de versiones para evitar exponer credenciales. |

### 7.2 Qué problema resuelve Docker en este proyecto

Docker resuelve el problema de **despliegue y reproducibilidad del entorno de base de datos**. Como el equipo no tiene MySQL instalado como servidor en Windows, usar Docker con un archivo `docker-compose.yml` permite:

- Levantar MySQL 8.0 con un solo comando (`docker compose up`) sin instalar nada manualmente en el sistema host.
- Aislar la base de datos en un contenedor, evitando conflictos de versiones, puertos o configuraciones con otros proyectos.
- Compartir el mismo entorno de base de datos entre los miembros del equipo (el archivo `docker-compose.yml` se sube al repositorio).
- Mantener el puerto 3307 expuesto en el host para que el backend de Node.js se conecte sin modificar la configuración de red del equipo.

En resumen, Docker elimina la frase "en mi máquina funciona" para la base de datos y reduce el tiempo de configuración inicial de horas a minutos.

### 7.3 Tabla resumen del stack tecnológico aprobado

| Capa | Tecnología | Versión / Configuración | Justificación |
|------|-----------|------------------------|---------------|
| **Backend** | Node.js + Express | JavaScript | Ya instalado; rápido desarrollo; lenguaje único en todo el stack |
| **Persistencia** | MySQL 8.0 | Docker (docker-compose.yml), puerto 3307 en host | Entorno reproducible; sin instalación manual; transacciones ACID |
| **ORM / Acceso a datos** | Prisma | JavaScript | Cliente tipado, migraciones automáticas, integra con VS Code |
| **Frontend** | React + Vite | JavaScript | Build rápido, desarrollo ligero, consume API REST |
| **Seguridad** | JWT + bcrypt | .env para credenciales (no se sube a GitHub) | Autenticación stateless; contraseñas cifradas; secretos protegidos |
| **Infraestructura** | Docker | Solo para MySQL 8.0 | Reproducibilidad y aislamiento de la base de datos |
| **Descartado** | Kubernetes | No aplica | Complejidad innecesaria para el volumen esperado y equipo pequeño |

---

## 8. Próximos pasos tras la aprobación del stack

1. Crear el archivo `docker-compose.yml` para MySQL 8.0 en el puerto 3307.
2. Configurar el archivo `.env` con credenciales de base de datos y secreto JWT (agregar a `.gitignore`).
3. Configurar el repositorio y estructura de carpetas (backend y frontend separados).
4. Definir el esquema de Prisma (`schema.prisma`) basado en el modelo de datos (Entidad-Relación).
5. Implementar la autenticación JWT y los middleware de autorización por rol.
6. Desarrollar los módulos de backend según la arquitectura monolítica modular aprobada.
7. Desarrollar la SPA de React + Vite consumiendo los endpoints REST.
8. Probar integración backend-frontend y transacciones ACID en MySQL.

> Archivo generado y guardado en `docs/PROPUESTA_STACK.md`. Quedo a la espera de tu autorización para continuar con el diseño del modelo de datos (Entidad-Relación).
