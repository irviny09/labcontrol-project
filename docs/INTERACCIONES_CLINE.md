# Bitácora de interacciones con Cline — LabControl

Registro de los prompts enviados al agente **Cline** en VS Code, el resumen de cada respuesta y las correcciones del equipo.
Las capturas de pantalla correspondientes están en `docs/evidencias/`. El historial completo puede consultarse y exportarse desde el panel de historial de Cline.

**Modelos utilizados:** `cline-free` (Nemotron) en las Fases 1–5; Google Gemini en T1.01.

---

## Fase 1 — Identificación del problema
**Modo:** Plan → Act

**Prompt:**
> Actúa como un arquitecto de software y analista de sistemas con experiencia en el desarrollo de aplicaciones web empresariales. Vamos a desarrollar una aplicación web denominada LabControl, cuyo propósito es solucionar el siguiente problema: En nuestra universidad no existe un sistema centralizado para administrar el inventario de los laboratorios ni para controlar el préstamo de laptops, proyectores, cables, herramientas y otros recursos. Actualmente los préstamos se registran en papel o de forma informal, lo que provoca que no se sepa qué equipos están disponibles, quién tiene cada equipo, cuándo debe devolverlo, ni qué equipos están dañados. Los actores involucrados son: Alumno, Docente, Encargado de laboratorio y Administrador. Antes de proponer cualquier solución tecnológica, analiza el problema y genera: descripción formal del problema, objetivo general, objetivos específicos, alcance inicial, requerimientos funcionales, requerimientos no funcionales, reglas de negocio y posibles riesgos. Guarda el análisis en docs/ANALISIS_PROBLEMA.md. No generes código todavía.

**Incidencia:** Cline intentó ejecutar un comando de Linux (`ls -la; find . -maxdepth 2 …`) para revisar la carpeta. Se rechazó y se le indicó:
> Estoy en Windows con PowerShell. La carpeta del proyecto está vacía, no necesitas revisarla. Continúa directamente con el análisis solicitado.

**Respuesta (resumen):** `docs/ANALISIS_PROBLEMA.md` con 210 líneas y 10 secciones: contexto, descripción formal, objetivos (1 general y 8 específicos), alcance MVP, 7 grupos de requerimientos funcionales (RF-01 a RF-07), 10 RNF, 10 reglas de negocio (RB-01 a RB-10), 8 riesgos, glosario y criterios de aceptación. El flujo principal quedó definido como Solicitud (Alumno) → Autorización (Docente) → Entrega → Devolución (Encargado).

**Acción del equipo:**
> Apruebo el análisis. Guárdalo en docs/ANALISIS_PROBLEMA.md

---

## Fase 2 — Matriz de actores
**Prompt:**
> Todavía no pasaremos a la arquitectura. Primero, con base en el análisis del problema que realizaste en docs/ANALISIS_PROBLEMA.md, construye una matriz de actores y responsabilidades. Identifica los actores principales y secundarios, sus responsabilidades, las operaciones que pueden realizar y los permisos que necesitan. Posteriormente, genera una matriz que relacione los actores con los módulos funcionales del sistema (inventario, préstamos, autorizaciones, entregas/devoluciones, equipos dañados, historial, usuarios). Finalmente, identifica posibles conflictos de permisos o responsabilidades que debamos resolver antes del diseño de la arquitectura. Guarda el resultado en docs/matriz_actores.md. No generes código.

**Respuesta (resumen):** 6 actores: Alumno, Docente, Encargado y Administrador como principales; Sistema/Backend y Auditor interno (futuro) como secundarios. Matriz de actores contra 7 módulos y 8 conflictos (CF-01 a CF-08), por ejemplo: permisos totales del Administrador, recursos bloqueados sin reactivación, relación Docente–Alumno no definida y validación de disponibilidad en varios momentos del flujo.

### Gobernanza del agente: preguntas del equipo
> 1. ¿Faltan actores? ¿Un actor para notificaciones o un Coordinador?
> 2. ¿Existen responsabilidades duplicadas entre el Encargado y el Administrador?
> 3. ¿Un alumno puede ver o cancelar la solicitud de otro alumno?
> 4. ¿Quién puede marcar un equipo como dañado y quién darlo de baja?
> 5. ¿Un docente puede solicitar préstamos para sí mismo? ¿Quién lo autoriza?
> 6. ¿Qué operaciones requieren autorización y qué pasa si un docente rechaza una solicitud?
> 7. ¿Qué pasa si un alumno no devuelve un equipo a tiempo?
>
> Actualiza docs/matriz_actores.md y agrega la sección "Decisiones de gobernanza".

**Respuesta (resumen):**
1. No faltan actores: el Sistema cubre las notificaciones.
2. Sí hay responsabilidades compartidas en Inventario, con alcances distintos.
3. No: cada alumno solo ve y cancela lo suyo.
4. El Encargado o el Administrador marcan un equipo como dañado; solo el Administrador lo da de baja.
5. **No** puede solicitar.
6. Si el docente rechaza, la solicitud queda *Rechazada* y los recursos se liberan.
7. El préstamo queda *Vencido*, se genera una alerta y el alumno queda bloqueado.

### Correcciones del equipo (no se aceptó la respuesta tal cual)
> 1. No estoy de acuerdo con que el Docente no pueda solicitar préstamos. Un docente necesita equipos para impartir clases. Decisión: el Docente puede solicitar préstamos para sí mismo; se aprueban automáticamente si hay disponibilidad y el Encargado realiza la entrega.
> 2. Elimina el actor "Auditor interno (futuro)", ya que está fuera del alcance. Sus funciones las cubre el Administrador.

**Resultado:** se corrigió DG-05, se agregaron las operaciones OP-DO-05 y OP-DO-06, se eliminó ACT-06 y se registraron ambas como *decisiones del equipo*.

---

## Fase 3 — Arquitectura
**Prompt:** el propuesto en el documento del proyecto (tres alternativas: monolítica modular, cliente-servidor por capas y microservicios, con diagrama Mermaid), adaptado a LabControl y guardado en `docs/PROPUESTA_ARQUITECTURA.md`.

**Respuesta (resumen):** 8 secciones, tabla comparativa con 7 criterios y diagrama Mermaid. **Recomendación: monolítica modular**, porque es la más rápida de desarrollar, da consistencia ACID para RB-08 y RB-02, requiere poca infraestructura, soporta el volumen del MVP y permite extraer módulos más adelante.

### Cuestionamiento de microservicios (gobernanza)
> ¿Qué servicios independientes necesitaríamos? ¿Qué datos administraría cada uno? ¿Cómo se comunicarían? ¿Qué pasa si uno cae? ¿Necesitamos API Gateway? ¿Vale la pena la complejidad? ¿Cómo se combina el monolito modular con un frontend SPA separado (cliente-servidor por capas)?

**Respuesta (resumen):** se necesitarían al menos 7 servicios, cada uno con su propia base de datos, comunicados por REST o gRPC más un *message broker*. Si cayera Inventario, no podría validarse la disponibilidad sin *circuit breakers* ni *Sagas*. El API Gateway sería prácticamente obligatorio. **No vale la pena** para este proyecto. Se aclaró que el diseño elegido es un monolito en capas consumido por un SPA vía API REST.

**Decisión del equipo** (agregada al documento): se acepta el monolito modular con backend en capas y frontend SPA. Se rechazan los microservicios porque el sistema es un solo dominio, necesita consistencia fuerte, el equipo es pequeño, el tiempo es limitado y la infraestructura no tendría beneficio real. No se usará Kubernetes.

---

## Fase 4 — Stack tecnológico
**Prompt:** el propuesto en el documento del proyecto, agregando: *"Considera que en mi equipo ya tengo instalado MySQL 8.0, Node.js y Visual Studio Code en Windows"*.

**Respuesta (resumen):** Node.js + Express, MySQL 8.0, Prisma, React (SPA), JWT y Docker solo para MySQL. Se descartaron NestJS, Spring Boot, PostgreSQL, Vue y Kubernetes, cada uno con su justificación.

### Ajustes del equipo
> 1. Corrección: MySQL no está instalado como servidor, por lo que usaremos Docker para MySQL 8.0 con docker-compose.yml en el puerto 3307. 2. No usaremos Kubernetes. 3. JavaScript, no TypeScript. 4. Frontend con React + Vite. 5. bcrypt y .env fuera de GitHub. Agrega la sección "Stack aprobado" con qué problema resuelve Docker.

---

## Fase 5 — Plan de desarrollo
**Modo:** Plan

**Prompt:** el propuesto en el documento del proyecto, con el orden de módulos: Configuración → Base de datos → Usuarios → Inventario → Préstamos → Entregas/Devoluciones → Frontend → Integración → Pruebas.

**Respuesta (resumen):** primera versión con 9 fases y **47 tareas**.

### Revisión del equipo
> Revisa el plan: que corresponda a la arquitectura; consolida las tareas pequeñas a unas 25–30; cada pantalla del frontend debe conectarse a la API real en la misma tarea; confirma docker-compose.yml (3307), .env.example y .gitignore; confirma pruebas Postman y de reglas de negocio en cada fase backend.

**Resultado:** plan consolidado en **29 tareas y 8 fases**, con todos los criterios cumplidos.

---

## Fase 6 — Ejecución
| Tarea | Ejecutor | Resultado |
|---|---|---|
| T1.01 | Cline (Gemini) | Backend Express y frontend React + Vite creados y verificados (`docs/informes/T1.01.md`) |
| T1.02 – T8.02 | Claude (Anthropic) | Ver `docs/informes/NOTA_EJECUCION.md` y los informes por tarea |

**Incidencias:**
- Se alcanzó el límite diario del modelo gratuito de Cline (*Daily free model limit reached*, saldo de créditos $0.00). El equipo cambió el proveedor de Cline a Google Gemini.
- Después de T1.01 también se agotó la cuota disponible, y el equipo decidió completar el desarrollo con Claude siguiendo el plan aprobado.

---

## Capturas de evidencia
Las capturas de cada fase están en [`docs/evidencias/cline/`](evidencias/cline/README.md), con un índice que indica qué muestra cada una.

## Errores de la IA detectados por el equipo
| Fase | Error de Cline | Corrección del equipo |
|---|---|---|
| 1 | Intentó ejecutar comandos de Linux (`find`, `head`) en Windows | Se rechazó el comando y se le indicó que el entorno es PowerShell |
| 1 | Insertó la palabra en chino "不明确" en la descripción formal del problema | Se reemplazó por "indefinición" en `ANALISIS_PROBLEMA.md` |
| 2 | Determinó que el Docente no podía solicitar préstamos | Decisión del equipo: el Docente sí puede, con autorización automática (DG-05) |
| 2 | Incluyó un actor "Auditor interno (futuro)" fuera del alcance | Se eliminó; sus funciones las cubre el Administrador |
| 4 | Asumió MySQL instalado y propuso TypeScript | Se usó Docker para MySQL y JavaScript |
| 5 | Generó un plan de 47 tareas, con el frontend separado de la integración | Se consolidó en 29 tareas y cada pantalla se conecta a la API en su propia tarea |
