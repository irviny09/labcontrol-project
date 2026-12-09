# ANALISIS PROBLEMA — LabControl

**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.0 (Análisis de requisitos — aprobado)  
**Fecha:** 9 de diciembre de 2026  
**Autor:** Arquitecto de Software / Analista de Sistemas  
**Estado:** Aprobado para continuar con diseño y desarrollo

---

## 1. Introducción y contexto

La universidad carece de un sistema centralizado para administrar el inventario de sus laboratorios y controlar el préstamo de activos móviles y fijos (laptops, proyectores, cables, herramientas, equipos de medición, etc.). Actualmente los préstamos se registran en papel o de forma informal (hojas de cálculo compartidas, mensajes, acuerdos verbales), lo que genera:

- Desconocimiento del estado real del inventario (qué equipos existen, cuántos, dónde están).
- Pérdida de trazabilidad: no se sabe quién tiene cada equipo ni cuándo debe devolverlo.
- Incapacidad para identificar equipos dañados, en mantenimiento o dados de baja.
- Dificultad para generar reportes de uso, morosidad y necesidades de adquisición.
- Riesgo de sustracción o deterioro sin responsable identificado.

El sistema **LabControl** debe centralizar el inventario y el ciclo de vida del préstamo, asignando responsabilidades claras a los distintos actores universitarios.

---

## 2. Descripción formal del problema

**Enunciado:**  
En la universidad no existe una plataforma de información unificada que permita registrar, consultar y administrar el inventario de recursos de laboratorio y sus préstamos. La gestión actual, basada en soportes en papel y procesos informales, no garantiza la integridad de los datos ni la trazabilidad de los activos, lo que provoca falta de disponibilidad real de equipos, pérdida de recursos, indefinición de responsabilidades y dificultad para la toma de decisiones de adquisición y mantenimiento.

**Partes interesadas principales:**  
- Alumnos (solicitantes de préstamo)  
- Docentes (autorizantes de solicitudes de alumnos)  
- Encargados de laboratorio (entrega/recepción física de equipos)  
- Administradores del sistema (gestión de inventario y usuarios)

**Consecuencias de no resolver el problema:**  
Pérdida patrimonial, equipos ociosos o no localizables, incumplimiento de fechas de devolución, imposibilidad de auditar el uso de recursos, y demora en la identificación de necesidades de reposición o mantenimiento.

---

## 3. Objetivos del sistema

### 3.1 Objetivo general

Desarrollar una aplicación web empresarial que centralice la administración del inventario de laboratorios y el control del ciclo de vida de los préstamos de equipos, garantizando trazabilidad, disponibilidad real de recursos y asignación de responsabilidades entre alumnos, docentes, encargados de laboratorio y administradores.

### 3.2 Objetivos específicos

1. **Inventariar** todos los recursos de laboratorio con sus atributos (categoría, marca, modelo, número de serie, estado, ubicación, fecha de adquisición, vida útil estimada).
2. **Gestionar usuarios** y roles del sistema (alumno, docente, encargado de laboratorio, administrador) con autenticación y autorización por rol.
3. **Registrar solicitudes de préstamo** iniciadas por alumnos y autorizadas (o rechazadas) por docentes antes de la entrega física.
4. **Controlar la entrega y recepción** de equipos por parte del encargado de laboratorio, actualizando el estado del activo y del préstamo.
5. **Consultar en tiempo real** la disponibilidad de equipos y el historial de préstamos por usuario y por recurso.
6. **Identificar y gestionar equipos dañados, en mantenimiento o dados de baja**, impidiendo su préstamo mientras no estén operativos.
7. **Generar alertas y reportes** de vencimientos, préstamos vencidos, morosidad, uso por categoría y estado del inventario.
8. **Garantizar integridad, seguridad y trazabilidad** de la información (quién, qué, cuándo y por qué se realizó cada acción).

---

## 4. Alcance inicial del proyecto

### 4.1 Incluido en el alcance (MVP / Versión 1.0)

| Ámbito | Alcance |
|--------|---------|
| **Usuarios y autenticación** | Registro, inicio de sesión, roles y permisos (alumno, docente, encargado, administrador). |
| **Inventario de recursos** | Alta, consulta, edición y baja lógica de equipos; categorías; estados (disponible, prestado, dañado, en mantenimiento, dado de baja). |
| **Solicitudes de préstamo** | Creación por alumno, autorización/rechazo por docente, registro de fecha estimada de devolución. |
| **Entrega y recepción física** | Confirmación por encargado de laboratorio al entregar y al recibir el equipo; cambio de estado del equipo y del préstamo. |
| **Consultas y reportes básicos** | Disponibilidad de equipos, préstamos activos por usuario, préstamos vencidos, historial de un equipo. |
| **Alertas básicas** | Notificación de préstamos próximos a vencer y vencidos (en pantalla o correo, según se defina en diseño). |
| **Administración** | Gestión de usuarios, catálogo de categorías y estados del sistema por el administrador. |

### 4.2 No incluido en el alcance inicial (versiones futuras)

- Mantenimiento correctivo/preventivo programado con órdenes de trabajo (solo registro de estado "en mantenimiento").
- Integración con sistemas académicos existentes (matrícula, nómina, LDAP/Active Directory institucional).
- App móvil nativa (solo web responsiva).
- Firmas digitales o biométricas para entrega/recepción.
- Módulo de compras/adquisiciones y gestión de proveedores.
- Pagos o multas automáticas por devolución tardía.
- Soporte multiusuarios concurrentes masivo (más de 500 usuarios activos simultáneos sin ajuste de infraestructura).

### 4.3 Suposiciones y restricciones iniciales

- Los usuarios ya existen como miembros de la universidad (el administrador da de alta las cuentas iniciales).
- El encargado de laboratorio opera desde un puesto fijo con acceso a la aplicación web.
- No se requiere integración con lectores de código de barras o RFID en el MVP (el registro es manual, aunque se deja diseñado para extenderse).
- El acceso es vía navegador web en equipos de escritorio y tablets.

---

## 5. Requerimientos funcionales (RF)

Cada requerimiento tiene identificador, nombre, descripción y prioridad (Alta / Media / Baja).

### RF-01 Gestión de usuarios y roles
- **RF-01.1** El sistema debe permitir al Administrador crear, editar, desactivar y consultar usuarios del sistema.
- **RF-01.2** Cada usuario debe tener asignado exactamente uno de los siguientes roles: Alumno, Docente, Encargado de laboratorio o Administrador.
- **RF-01.3** El sistema debe autenticar a los usuarios mediante credenciales (usuario/contraseña) y mantener la sesión activa.
- **RF-01.4** El acceso a cada funcionalidad debe restringirse según el rol del usuario autenticado.

### RF-02 Gestión del inventario de recursos
- **RF-02.1** El Administrador y el Encargado de laboratorio deben poder registrar nuevos recursos con: nombre, categoría, marca, modelo, número de serie, código interno, estado, ubicación física, fecha de adquisición y vida útil estimada.
- **RF-02.2** El sistema debe permitir consultar el inventario con filtros por categoría, estado y ubicación.
- **RF-02.3** El sistema debe permitir editar los datos de un recurso (excepto campos que impliquen historial de préstamo).
- **RF-02.4** El sistema debe permitir dar de baja lógica un recurso (no eliminarlo físicamente) cuando se retire del parque tecnológico.
- **RF-02.5** Cada recurso debe tener un historial de cambios de estado y de préstamos asociados.

### RF-03 Solicitudes de préstamo
- **RF-03.1** El Alumno debe poder crear una solicitud de préstamo seleccionando uno o más recursos disponibles y especificando la fecha y hora estimada de devolución.
- **RF-03.2** El Docente debe poder consultar las solicitudes pendientes de sus alumnos y autorizarlas o rechazarlas (con motivo opcional).
- **RF-03.3** Una solicitud solo puede pasar a "Entregada" si ha sido previamente autorizada por un Docente.
- **RF-03.4** El sistema debe bloquear la selección de recursos que no estén en estado "Disponible".

### RF-04 Entrega y recepción física
- **RF-04.1** El Encargado de laboratorio debe poder confirmar la entrega de un recurso aprobado, marcando el préstamo como "Entregado" y el recurso como "Prestado".
- **RF-04.2** El Encargado de laboratorio debe poder registrar la recepción del recurso al ser devuelto, marcando el préstamo como "Devuelto" y el recurso como "Disponible" (o "Dañado"/"En mantenimiento", según corresponda).
- **RF-04.3** Al recibir un recurso, el encargado debe poder registrar una nota de condición y, si aplica, cambiar el estado del recurso a "Dañado" o "En mantenimiento".

### RF-05 Consultas y reportes
- **RF-05.1** Cualquier usuario autenticado debe poder consultar la disponibilidad de un recurso (disponible/prestado/dañado/en mantenimiento).
- **RF-05.2** El Alumno debe poder consultar sus propias solicitudes de préstamo y su historial.
- **RF-05.3** El Docente debe poder consultar las solicitudes de sus alumnos y los préstamos activos de estos.
- **RF-05.4** El Encargado de laboratorio debe poder consultar los préstamos pendientes de entrega y recepción del día.
- **RF-05.5** El Administrador debe poder generar reportes de: préstamos vencidos, recursos más solicitados, recursos dañados/en mantenimiento y morosidad por usuario.

### RF-06 Alertas y notificaciones
- **RF-06.1** El sistema debe identificar y marcar automáticamente los préstamos cuya fecha estimada de devolución haya pasado sin devolución registrada (estado "Vencido").
- **RF-06.2** El sistema debe notificar (en la interfaz) al Alumno y al Encargado cuando un préstamo esté próximo a vencer (24 horas antes) y cuando ya haya vencido.

### RF-07 Administración de catálogos
- **RF-07.1** El Administrador debe poder gestionar el catálogo de categorías de recursos (alta, edición, desactivación).
- **RF-07.2** El Administrador debe poder gestionar los estados posibles de un recurso y de un préstamo.

---

## 6. Requerimientos no funcionales (RNF)

| ID | Categoría | Descripción |
|----|-----------|-------------|
| **RNF-01** | Usabilidad | La interfaz debe ser responsiva y usable en navegadores de escritorio y tablets; las tareas principales (solicitar préstamo, entregar/recepcionar) no deben exceder 3 clics desde el menú principal. |
| **RNF-02** | Rendimiento | Las consultas al inventario y listados de préstamos deben responder en menos de 2 segundos con hasta 5,000 recursos y 10,000 préstamos históricos. |
| **RNF-03** | Seguridad | Las contraseñas deben almacenarse hasheadas; las comunicaciones deben ir sobre HTTPS; las sesiones deben caducar por inactividad (30 minutos). |
| **RNF-04** | Integridad de datos | No se debe permitir prestar un recurso que no esté en estado "Disponible"; no se puede entregar un préstamo sin autorización docente previa. |
| **RNF-05** | Disponibilidad | El sistema debe estar disponible en horario laboral de la universidad (lunes a viernes, 7:00–22:00) con un objetivo de disponibilidad del 99%. |
| **RNF-06** | Mantenibilidad | El código debe seguir capas claras (presentación, lógica de negocio, acceso a datos) y contar con documentación de esquema de base de datos y endpoints (si es API). |
| **RNF-07** | Portabilidad | La aplicación debe ser ejecutable en entornos Windows/Linux y desplegarse en servidor web estándar (IIS, Apache o contenedor Docker). |
| **RNF-08** | Escalabilidad | La arquitectura debe soportar crecimiento hasta 2,000 usuarios activos sin rediseño de la base de datos. |
| **RNF-09** | Auditoría | Cada acción crítica (crear préstamo, autorizar, entregar, recibir, cambiar estado) debe registrar usuario, fecha/hora y acción en un log de auditoría. |
| **RNF-10** | Backup | Se deben programar respaldos diarios de la base de datos con retención mínima de 30 días. |

---

## 7. Reglas de negocio (RB)

| ID | Regla |
|----|-------|
| **RB-01** | Un Alumno solo puede solicitar préstamo de recursos que estén en estado "Disponible". |
| **RB-02** | Una solicitud de préstamo creada por un Alumno no avanza hasta que un Docente la autorice. |
| **RB-03** | Un Alumno con préstamo(s) vencido(s) no puede crear nuevas solicitudes hasta regularizar la devolución. |
| **RB-04** | Un recurso en estado "Prestado", "Dañado", "En mantenimiento" o "Dado de baja" no puede ser seleccionado para un nuevo préstamo. |
| **RB-05** | Solo el Encargado de laboratorio puede marcar un préstamo como "Entregado" o "Devuelto". |
| **RB-06** | Al recibir un recurso, el Encargado puede actualizar su estado; si lo marca como "Dañado" o "En mantenimiento", queda bloqueado para nuevos préstamos hasta que el Administrador lo restablezca a "Disponible". |
| **RB-07** | La fecha estimada de devolución no puede ser anterior a la fecha de entrega. |
| **RB-08** | Un recurso solo puede tener un préstamo activo a la vez. |
| **RB-09** | El Administrador es el único rol que puede dar de baja un recurso o reactivar uno dado de baja. |
| **RB-10** | Los préstamos vencidos se identifican automáticamente por el sistema al comparar la fecha actual con la fecha estimada de devolución.

---

## 8. Riesgos del proyecto

| ID | Riesgo | Probabilidad | Impacto | Mitigación |
|----|--------|--------------|---------|------------|
| **RI-01** | Resistencia al cambio de los usuarios (encargados y alumnos) acostumbrados a procesos en papel. | Media | Alto | Capacitación previa, piloto en un laboratorio, diseño de interfaz sencillo y folletos de instrucción. |
| **RI-02** | Datos del inventario inicial incompletos o desactualizados (no se sabe qué equipos existen realmente). | Alta | Alto | Campaña de inventario físico previa a la puesta en producción; validación por el Encargado de laboratorio. |
| **RI-03** | Falta de conectividad estable en los laboratorios para operar la aplicación web. | Media | Medio | Diseñar la aplicación para funcionar en red local; evaluar modo offline como mejora futura. |
| **RI-04** | Pérdida o robo de equipos entre la entrega y el registro en el sistema. | Baja | Alto | Asignar responsable al momento de la entrega (firma digital o registro de usuario del encargado) y rondas de auditoría física periódicas. |
| **RI-05** | Sobrecarga del Administrador por gestionar usuarios y catálogos inicialmente. | Media | Medio | Permitir que el Encargado de laboratorio edite algunos campos del inventario y delegar creación de usuarios por lote. |
| **RI-06** | Bajo alcance de integración con sistemas existentes de la universidad, generando duplicidad de usuarios. | Media | Medio | Definir desde el inicio el proceso de alta de usuarios y considerar integración LDAP/SSO en versión 2.0. |
| **RI-07** | Fallas de seguridad o acceso no autorizado a datos de usuarios y préstamos. | Baja | Alto | Aplicar controles de acceso por rol, HTTPS, hasheo de contraseñas y log de auditoría. |
| **RI-08** | Abandono del proyecto por falta de patrocinio institucional tras el despliegue. | Media | Alto | Obtener compromiso escrito de la dirección de la universidad y del departamento de informática antes del inicio del desarrollo. |

---

## 9. Glosario (términos clave)

- **Recurso / Equipo:** Bien mueble del laboratorio (laptop, proyector, cable, herramienta, etc.) identificable en el inventario.
- **Préstamo:** Instancia de asignación temporal de uno o más recursos a un Alumno, con fecha de entrega y devolución estimada.
- **Solicitud:** Petición de préstamo creada por un Alumno que requiere autorización de un Docente antes de ser entregada.
- **Estado del recurso:** Disponible, Prestado, Dañado, En mantenimiento, Dado de baja.
- **Estado del préstamo:** Pendiente de autorización, Autorizado, Entregado, Devuelto, Vencido, Rechazado.
- **Encargado de laboratorio:** Personal responsable de la custodia física y la entrega/recepción de equipos.

---

## 10. Criterios de aceptación del análisis (aprobados)

1. Los cuatro roles (Alumno, Docente, Encargado de laboratorio, Administrador) cubren los actores reales de la universidad.
2. El flujo Solicitud → Autorización Docente → Entrega Encargado → Devolución Encargado refleja el proceso operativo deseado.
3. Los requerimientos funcionales y no funcionales son suficientes para el MVP.
4. Las reglas de negocio (especialmente RB-03 sobre préstamos vencidos) están alineadas con la normativa universitaria.
5. El alcance inicial (incluido/no incluido) es aceptable para la primera versión.

---

**Siguiente paso:** Diseño de arquitectura, modelo de datos (ER), diagrama de casos de uso y definición de pila tecnológica.

> Archivo generado y guardado en `docs/ANALISIS_PROBLEMA.md`. Quedo a la espera de tu instrucción para continuar con el diseño de la arquitectura y el modelo de datos.