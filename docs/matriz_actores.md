# MATRIZ DE ACTORES Y RESPONSABILIDADES — LabControl

**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.0 (basado en ANALISIS_PROBLEMA.md aprobado)  
**Fecha:** 9 de diciembre de 2026  
**Estado:** Borrador para revisión

---

## 1. Matriz de actores y responsabilidades

### 1.1 Identificación de actores

| ID | Actor | Tipo | Descripción |
|----|-------|------|-------------|
| **ACT-01** | Alumno | Principal | Miembro de la universidad que solicita préstamos de recursos de laboratorio y consulta el estado de sus propias solicitudes. |
| **ACT-02** | Docente | Principal | Docente universitario que autoriza o rechaza las solicitudes de préstamo de sus alumnos y que también puede solicitar préstamos de equipos para impartir clases. Sus propias solicitudes no requieren autorización de otro docente; se aprueban automáticamente si hay disponibilidad. |
| **ACT-03** | Encargado de laboratorio | Principal | Personal encargado de la custodia física del laboratorio; realiza la entrega y recepción de equipos. |
| **ACT-04** | Administrador | Principal | Usuario con privilegios de administración del sistema; gestiona usuarios, catálogos, inventario y configuración general. |
| **ACT-05** | Sistema / Backend | Secundario | Procesos automáticos del sistema (identificación de préstamos vencidos, generación de alertas, log de auditoría). |

### 1.2 Responsabilidades, operaciones y permisos por actor

#### ACT-01 — Alumno

**Responsabilidades:**
- Solicitar préstamo de uno o más recursos disponibles.
- Especificar fecha y hora estimada de devolución.
- Devolver los equipos en las condiciones y fechas acordadas.
- Consultar el estado de sus propias solicitudes y préstamos.

**Operaciones que puede realizar:**
| ID | Operación | Módulo | Descripción |
|----|-----------|--------|-------------|
| OP-AL-01 | Consultar inventario disponible | Inventario | Ver recursos con estado "Disponible". |
| OP-AL-02 | Crear solicitud de préstamo | Préstamos | Seleccionar recurso(s) disponible(s) y definir fecha estimada de devolución. |
| OP-AL-03 | Consultar mis solicitudes | Préstamos | Ver lista de solicitudes propias con su estado actual. |
| OP-AL-04 | Consultar mis préstamos activos | Préstamos | Ver préstamos entregados y no devueltos. |
| OP-AL-05 | Recibir notificaciones | Alertas | Recibir avisos de préstamo próximo a vencer o vencido. |

**Permisos necesarios:**
- Lectura de catálogo de recursos (solo estado "Disponible").
- Escritura sobre solicitudes de préstamo propias.
- Lectura sobre solicitudes y préstamos propios.
- No puede modificar ni eliminar recursos del inventario.
- No puede autorizar solicitudes (ni propias ni de otros).
- No puede entregar ni recibir equipos físicamente.
- **No puede ver, consultar ni cancelar solicitudes de préstamo de otros alumnos.** Solo accede a sus propias solicitudes y préstamos.

#### ACT-02 — Docente

**Responsabilidades:**
- Revisar solicitudes de préstamo pendientes de sus alumnos.
- Autorizar o rechazar solicitudes de sus alumnos (con motivo opcional al rechazar).
- Consultar préstamos activos de sus alumnos.
- Solicitar préstamos de equipos para impartir clases propias (no requieren autorización de otro docente; se aprueban automáticamente si hay disponibilidad).

**Operaciones que puede realizar:**
| ID | Operación | Módulo | Descripción |
|----|-----------|--------|-------------|
| OP-DO-01 | Consultar solicitudes pendientes | Autorizaciones | Ver solicitudes de sus alumnos esperando autorización. |
| OP-DO-02 | Autorizar solicitud | Autorizaciones | Aprobar una solicitud de alumno para que pase a estado "Autorizado". |
| OP-DO-03 | Rechazar solicitud | Autorizaciones | Rechazar una solicitud de alumno con motivo opcional. |
| OP-DO-04 | Consultar préstamos activos de sus alumnos | Préstamos | Ver préstamos entregados y activos de alumnos a su cargo. |
| OP-DO-05 | Crear solicitud de préstamo propio | Préstamos | Solicitar recursos para impartir clases. Se aprueba automáticamente si hay disponibilidad. |
| OP-DO-06 | Consultar sus propias solicitudes y préstamos | Préstamos | Ver estado de sus solicitudes y préstamos como solicitante. |

**Permisos necesarios:**
- Lectura de solicitudes de préstamo de alumnos vinculados a él.
- Escritura sobre autorización de solicitudes de alumnos (aprobar/rechazar).
- Lectura de préstamos activos de sus alumnos.
- Escritura sobre solicitudes de préstamo propias (crear como solicitante).
- Lectura sobre sus propias solicitudes y préstamos.
- No puede entregar ni recibir equipos físicamente (solo el Encargado).
- No puede gestionar usuarios ni catálogos.
- Sus solicitudes propias no requieren autorización de otro docente; se aprueban automáticamente si hay disponibilidad.

#### ACT-03 — Encargado de laboratorio

**Responsabilidades:**
- Confirmar entrega física de recursos aprobados (marcar préstamo como "Entregado" y recurso como "Prestado").
- Confirmar recepción física de recursos devueltos (marcar préstamo como "Devuelto" y actualizar estado del recurso).
- Registrar nota de condición al recibir un equipo (ej. "Dañado", "En mantenimiento").
- Consultar préstamos pendientes de entrega o recepción del día.

**Operaciones que puede realizar:**
| ID | Operación | Módulo | Descripción |
|----|-----------|--------|-------------|
| OP-EN-01 | Consultar préstamos listos para entrega | Entregas/Devoluciones | Ver préstamos autorizados pendiente de entrega física. |
| OP-EN-02 | Registrar entrega de equipo | Entregas/Devoluciones | Marcar préstamo como "Entregado" y recurso como "Prestado". |
| OP-EN-03 | Consultar devoluciones pendientes | Entregas/Devoluciones | Ver préstamos entregados con fecha de devolución vencida o próxima. |
| OP-EN-04 | Registrar recepción de equipo | Entregas/Devoluciones | Marcar préstamo como "Devuelto" y definir nuevo estado del recurso. |
| OP-EN-05 | Registrar nota de condición | Equipos dañados | Adjuntar observación al recibir un equipo (ej. daño, desgaste). |
| OP-EN-06 | Cambiar estado de recurso a Dañado/En mantenimiento | Equipos dañados | Bloquear recurso para nuevos préstamos hasta que Administrador lo restablezca. |
| OP-EN-07 | Consultar inventario | Inventario | Ver estado y disponibilidad de recursos. |
| OP-EN-08 | Editar campos no críticos de recurso | Inventario | Editar únicamente campos no críticos (ej. ubicación, notas generales). No puede editar número de serie, categoría, estado de baja lógica ni campos que afecten el historial de préstamos. |

**Permisos necesarios:**
- Lectura y escritura sobre préstamos en estados "Autorizado", "Entregado", "Devuelto".
- Escritura sobre estado del recurso al entregar o recibir.
- Lectura de inventario y catálogos.
- Escritura limitada sobre campos no críticos del inventario (ubicación, notas).
- No puede autorizar solicitudes (solo el Docente).
- No puede dar de baja ni reactivar recursos (solo el Administrador).
- No puede crear usuarios ni gestionar catálogos.
- No puede editar campos críticos del recurso (número de serie, categoría, estado de baja lógica).

#### ACT-04 — Administrador

**Responsabilidades:**
- Gestionar usuarios del sistema (alta, edición, desactivación, consulta).
- Gestionar catálogos de categorías y estados de recursos/préstamos.
- Administrar el inventario de recursos (alta, edición, baja lógica, reactivación).
- Generar reportes de vencimientos, morosidad, uso y equipos dañados.
- Restablecer recursos de "Dañado"/"En mantenimiento" a "Disponible".

**Operaciones que puede realizar:**
| ID | Operación | Módulo | Descripción |
|----|-----------|--------|-------------|
| OP-AD-01 | Crear usuario | Usuarios | Dar de alta un nuevo usuario con rol asignado. |
| OP-AD-02 | Editar usuario | Usuarios | Modificar datos y rol de un usuario existente. |
| OP-AD-03 | Desactivar usuario | Usuarios | Deshabilitar acceso de un usuario sin eliminarlo. |
| OP-AD-04 | Consultar usuarios | Usuarios | Ver listado de usuarios y sus roles. |
| OP-AD-05 | Gestionar categorías | Usuarios / Catálogos | Alta, edición y desactivación de categorías de recursos. |
| OP-AD-06 | Gestionar estados | Usuarios / Catálogos | Configurar estados posibles de recursos y préstamos. |
| OP-AD-07 | Registrar recurso | Inventario | Alta de un nuevo recurso en el inventario. |
| OP-AD-08 | Editar recurso | Inventario | Modificar datos de un recurso existente. |
| OP-AD-09 | Dar de baja lógica recurso | Inventario | Retirar recurso del parque tecnológico (baja lógica). |
| OP-AD-10 | Reactivar recurso | Inventario | Cambiar recurso de "Dado de baja" a "Disponible". |
| OP-AD-11 | Restablecer recurso dañado | Equipos dañados | Cambiar recurso de "Dañado"/"En mantenimiento" a "Disponible". |
| OP-AD-12 | Generar reportes | Historial / Reportes | Ver reportes de vencimientos, morosidad, uso, dañados. |
| OP-AD-13 | Consultar log de auditoría | Historial | Revisar acciones críticas registradas en el sistema. |

**Permisos necesarios:**
- Acceso completo a todos los módulos del sistema (CRUD sobre usuarios, catálogos, inventario).
- Escritura sobre estados de recursos (incluye reactivación y restablecimiento).
- Lectura y generación de todos los reportes.
- Lectura de log de auditoría.
- Puede realizar cualquier operación de administración, **excepto autorizar solicitudes de préstamo** (eso requiere rol Docente vinculado al alumno).

#### ACT-05 — Sistema / Backend

**Responsabilidades:**
- Identificar automáticamente préstamos vencidos (fecha estimada de devolución superada sin devolución registrada).
- Generar alertas de préstamo próximo a vencer (24 horas antes) y vencido.
- Registrar en el log de auditoría cada acción crítica (quién, qué, cuándo, por qué).
- Mantener integridad de datos (estado del recurso sincronizado con estado del préstamo).

**Operaciones que realiza:**
| ID | Operación | Módulo | Descripción |
|----|-----------|--------|-------------|
| OP-SY-01 | Marcar préstamo como vencido | Alertas | Cambio automático de estado a "Vencido" al pasar la fecha estimada. |
| OP-SY-02 | Generar alerta de vencimiento próximo | Alertas | Notificación 24 horas antes de la fecha estimada de devolución. |
| OP-SY-03 | Registrar acción en log de auditoría | Historial | Registro automático de usuario, fecha/hora y acción ejecutada. |
| OP-SY-04 | Validar integridad de datos | Inventario / Préstamos | Impedir préstamo de recurso no disponible o entrega sin autorización. |

**Permisos necesarios:**
- Escritura sobre estados de préstamo y alertas (interno del sistema).
- Escritura sobre log de auditoría.
- Lectura de todos los módulos para validación de reglas de negocio.
- No tiene intervención humana directa; opera mediante reglas automáticas.

---

## 2. Matriz de actores vs módulos funcionales

| Módulo funcional | Alumno | Docente | Encargado de laboratorio | Administrador | Sistema / Backend |
|------------------|--------|---------|--------------------------|---------------|-------------------|
| **Inventario** | Lectura (solo disponible) | Lectura (solo disponible) | Lectura | Lectura / Escritura / Baja lógica | Lectura / Validación integridad |
| **Préstamos** | Crear / Leer (propios) | Crear (propios, auto-aprobado) / Leer (propios y de sus alumnos) | Leer / Actualizar estado | Lectura completa | Actualizar estado (vencido) |
| **Autorizaciones** | — | Autorizar / Rechazar (solicitudes de alumnos) | — | Lectura completa | Validación de regla (requiere autorización para alumnos) |
| **Entregas / Devoluciones** | — | — | Entregar / Recibir / Nota de condición | Lectura completa | Validación integridad |
| **Equipos dañados** | — | — | Marcar Dañado / En mantenimiento | Restablecer a Disponible | — |
| **Historial / Auditoría** | Leer (propio) | Leer (propio y de sus alumnos) | Leer (operaciones propias) | Leer completo + Log | Escritura de log |
| **Usuarios** | — | — | — | CRUD completo | — |

**Leyenda de acceso:**
- — = No tiene acceso al módulo.
- Lectura = Puede consultar información.
- Escritura = Puede crear/modificar registros.
- CRUD = Alta, consulta, edición y desactivación/baja.

---

## 3. Posibles conflictos de permisos y responsabilidades

Antes de iniciar el diseño de la arquitectura, se deben resolver los siguientes conflictos identificados:

| ID | Conflicto | Actores involucrados | Impacto | Recomendación de resolución |
|----|-----------|----------------------|---------|------------------------------|
| **CF-01** | El Administrador tiene permisos totales, incluyendo operaciones que deberían estar segregadas por función (ej. puede autorizar su propio préstamo si también es alumno o docente). | Administrador vs. Docente / Alumno | Riesgo de fraude o error: un administrador podría aprobar préstamos para sí mismo sin el control docente requerido por RB-02. | Implementar regla de negocio a nivel de aplicación: el Administrador no puede autorizar solicitudes de préstamo, aunque tenga permisos de escritura en el módulo de autorizaciones. La autorización debe requerir rol Docente vinculado al alumno solicitante. |
| **CF-02** | El Encargado de laboratorio puede marcar un recurso como "Dañado" o "En mantenimiento" al recibirlo, pero solo el Administrador puede restablecerlo a "Disponible". Si el Administrador no está disponible, el recurso queda bloqueado indefinidamente. | Encargado vs. Administrador | Cuello de botella operativo; recursos inutilizables por falta de quien los reactive. | Establecer un SLA de reactivación (ej. 24-48 horas) o habilitar a un Encargado senior con permiso de reactivación limitada bajo supervisión del Administrador. |
| **CF-03** | Un Alumno con préstamo vencido no puede crear nuevas solicitudes (RB-03), pero el sistema debe identificar automáticamente el vencimiento. Si el proceso automático falla o hay latencia, el alumno podría crear una nueva solicitud antes de que el sistema lo bloquee. | Sistema vs. Alumno | Inconsistencia de datos; préstamo concurrente no permitido por RB-08. | Validar RB-03 en tiempo real al momento de crear la solicitud (verificar préstamos vencidos del alumno), no solo depender del proceso batch automático. |
| **CF-04** | El Docente autoriza solicitudes de "sus alumnos", pero el análisis no define cómo se vincula un Docente con sus alumnos en el sistema. | Docente vs. Alumno | Ambiguedad operativa; el Docente no sabría qué solicitudes debe revisar. | Definir en el modelo de datos una relación Docente-Alumno (ej. por programa académico, curso o asignación explícita). |
| **CF-05** | El Encargado de laboratorio confirma la entrega y recepción física, pero no hay un mecanismo de doble validación (ej. firma del alumno al recibir). Si un equipo se pierde entre la entrega y el registro en el sistema, la responsabilidad es ambigua. | Encargado vs. Alumno | Pérdida patrimonial sin responsable claro. | Considerar como mejora futura (fuera de MVP) una confirmación digital del alumno al momento de la entrega física, o un campo de "observaciones de entrega" firmado por el encargado. |
| **CF-06** | El sistema marca automáticamente préstamos como "Vencido", pero el estado del recurso asociado sigue siendo "Prestado" hasta que el Encargado registre la devolución. Esto genera inconsistencia: un recurso puede estar "Prestado" y el préstamo "Vencido" simultáneamente. | Sistema vs. Encargado | Confusión en el inventario; el recurso no aparece como disponible aunque el préstamo esté vencido. | Definir regla de negocio: cuando un préstamo pasa a "Vencido", el recurso debe mantener estado "Prestado" pero marcarse como "Sobre vencido" o similar, y solo el Encargado puede actualizarlo al recibirlo físicamente. |
| **CF-07** | El Administrador gestiona usuarios y catálogos, pero el Encargado de laboratorio también puede editar algunos campos del inventario (RF-02.1). No está claro qué campos puede editar cada uno. | Administrador vs. Encargado | Riesgo de sobrescritura de datos críticos (número de serie, estado). | Especificar a nivel de diseño qué campos del recurso son editables por el Encargado (ej. ubicación, notas) y cuáles son exclusivos del Administrador (ej. número de serie, categoría, estado de baja lógica). |
| **CF-08** | El Alumno puede solicitar uno o más recursos en una sola solicitud, pero RB-08 dice que un recurso solo puede tener un préstamo activo. Si un alumno solicita múltiples recursos y uno ya fue prestado a otro alumno entre la creación y la autorización, la solicitud podría fallar parcialmente. | Alumno vs. Sistema | Experiencia de usuario deficiente; solicitudes parcialmente rechazadas. | Implementar bloqueo optimista o validación de disponibilidad en el momento de la autorización del Docente y de la entrega del Encargado, no solo al crear la solicitud. |

---

---

## 4. Decisiones de gobernanza

A continuación se responden las preguntas clave de gobernanza y permisos identificadas durante el análisis:

### DG-01. ¿Faltan actores? (Notificaciones automáticas, Auditor o Coordinador)

**No faltan actores principales.** Las notificaciones automáticas (préstamos próximos a vencer, vencidos, alertas) son responsabilidad del **Sistema / Backend (ACT-05)**, que opera mediante reglas automáticas sin intervención humana directa. No se requiere un actor humano dedicado exclusivamente a notificaciones.

El actor **Auditor interno** fue eliminado del alcance del MVP. Sus funciones de consulta de reportes y log de auditoría son cubiertas por el **Administrador (ACT-04)**. Un **Coordinador de laboratorio** tampoco se incluye como actor separado en el MVP porque sus funciones de supervisión están cubiertas por el Administrador. Si la universidad lo requiere en versiones futuras, se puede agregar como rol con permisos de lectura sobre reportes y log de auditoría.

### DG-02. ¿Existen responsabilidades duplicadas entre el Encargado de laboratorio y el Administrador?

**Sí, existen responsabilidades compartidas en el módulo de Inventario, pero con alcances diferenciados:**

| Responsabilidad | Encargado de laboratorio | Administrador |
|-----------------|--------------------------|---------------|
| Consultar inventario | ✅ Sí | ✅ Sí |
| Editar campos no críticos (ubicación, notas) | ✅ Sí | ✅ Sí |
| Editar campos críticos (número de serie, categoría) | ❌ No | ✅ Sí |
| Dar de baja lógica un recurso | ❌ No | ✅ Sí |
| Reactivar un recurso dado de baja | ❌ No | ✅ Sí |
| Marcar recurso como Dañado/En mantenimiento | ✅ Sí (al recibir) | ✅ Sí |
| Restablecer recurso a Disponible | ❌ No | ✅ Sí |

**Decisión:** El Encargado puede editar únicamente campos no críticos del inventario (ubicación, notas generales). Los campos críticos (número de serie, categoría, estado de baja lógica) son exclusivos del Administrador. Esto evita sobrescrituras accidentales de datos patrimoniales.

### DG-03. ¿Un alumno puede ver o cancelar la solicitud de préstamo de otro alumno?

**No.** Un Alumno solo puede:
- Ver sus propias solicitudes y préstamos.
- Cancelar (o modificar) únicamente sus propias solicitudes pendientes de autorización.

No tiene acceso a solicitudes de otros alumnos, incluso si están en el mismo curso o programa. Cada solicitud está vinculada al alumno que la creó y el sistema filtra por propietario.

### DG-04. ¿Quién puede marcar un equipo como dañado y quién puede darlo de baja del inventario?

- **Marcar como Dañado o En mantenimiento:** El **Encargado de laboratorio** puede hacerlo al momento de recibir un equipo devuelto (operación OP-EN-05 / OP-EN-06). También el Administrador puede hacerlo en cualquier momento.
- **Dar de baja lógica del inventario:** Solo el **Administrador** (operación OP-AD-09). El Encargado no puede dar de baja un recurso, solo cambiar su estado operativo a "Dañado" o "En mantenimiento", quedando bloqueado para nuevos préstamos hasta que el Administrador lo restablezca o dé de baja.

### DG-05. ¿Un docente puede solicitar préstamos para sí mismo? ¿Quién lo autoriza?

**Sí.** El Docente puede solicitar préstamos de equipos para impartir sus propias clases. Estas solicitudes **no requieren autorización de otro docente**; se aprueban automáticamente si hay disponibilidad de los recursos solicitados. El Encargado de laboratorio es quien realiza la entrega física del equipo al docente.

Esta es una **decisión del equipo de trabajo** basada en la necesidad operativa de los docentes de contar con equipos para sus actividades académicas sin depender de un flujo de autorización adicional.

### DG-06. ¿Qué operaciones requieren autorización y qué pasa si un docente rechaza una solicitud?

**Operaciones que requieren autorización de un Docente:**
- Crear una solicitud de préstamo por parte de un Alumno → debe ser autorizada por un Docente antes de poder ser entregada.
- Sin autorización docente, la solicución queda en estado "Pendiente de autorización" y no avanza a "Entregado".

**Si un Docente rechaza una solicitud:**
- La solicitud pasa a estado "Rechazado".
- El Alumno recibe la notificación del rechazo (con motivo opcional proporcionado por el Docente).
- Los recursos seleccionados en la solicitud rechazada quedan liberados y vuelven a estar disponibles para otros alumnos.
- El Alumno puede crear una nueva solicitud si lo desea, pero deberá pasar nuevamente por el proceso de autorización.

### DG-07. ¿Qué pasa si un alumno no devuelve un equipo a tiempo?

1. El **Sistema / Backend** identifica automáticamente el préstamo como "Vencido" cuando la fecha estimada de devolución ha pasado sin que el Encargado registre la devolución.
2. Se genera una alerta de préstamo vencido visible para el Alumno y el Encargado de laboratorio.
3. El Alumno **no puede crear nuevas solicitudes de préstamo** hasta que regularice la devolución (regla de negocio RB-03).
4. El recurso asociado mantiene el estado "Prestado" hasta que el Encargado registre la recepción física. El préstamo está "Vencido" pero el equipo aún no se marca como disponible.
5. El Administrador puede ver el préstamo vencido en los reportes de morosidad y tomar acciones administrativas (notificación al alumno, bloqueo de cuenta, etc.).

---

### Nota de gobernanza — Correcciones registradas por el equipo

Las siguientes correcciones fueron acordadas como **decisiones del equipo de trabajo** y quedan registradas para el diseño de arquitectura:

1. **Docente como solicitante propio:** El Docente puede solicitar préstamos de equipos para impartir clases. Estas solicitudes no requieren autorización de otro docente; se aprueban automáticamente si hay disponibilidad. El Encargado de laboratorio realiza la entrega física. (Registrado en DG-05).

2. **Eliminación del actor Auditor interno:** El actor "Auditor interno (futuro)" fue eliminado del alcance del MVP. Sus funciones de consulta de reportes y log de auditoría son asumidas por el Administrador (ACT-04). (Registrado en DG-01).

---

**Siguiente paso sugerido**

Una vez revisada y aprobada esta matriz, se recomienda continuar con:
1. Diseño de arquitectura (capas, componentes, despliegue).
2. Modelo de datos (Entidad-Relación) derivado de los actores, módulos y reglas de negocio definidos.
3. Definición de la pila tecnológica.

> Archivo generado y guardado en `docs/matriz_actores.md`. Quedo a la espera de tus comentarios antes de pasar al diseño de arquitectura.