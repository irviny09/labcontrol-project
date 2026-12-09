# PROPUESTA DE ARQUITECTURA — LabControl

**Sistema:** LabControl — Gestión de Inventario y Préstamo de Recursos de Laboratorio  
**Versión:** 1.0  
**Fecha:** 9 de diciembre de 2026  
**Autor:** Arquitecto de Software  
**Estado:** Propuesta para revisión  
**Basado en:** docs/ANALISIS_PROBLEMA.md, docs/matriz_actores.md

---

## 1. Contexto y requisitos de arquitectura

La propuesta parte de los elementos definidos en el análisis del problema y la matriz de actores:

- **Actores:** Alumno, Docente, Encargado de laboratorio, Administrador, Sistema/Backend.
- **Módulos funcionales:** Usuarios, Inventario, Préstamos, Autorizaciones, Entregas/Devoluciones, Equipos dañados, Historial/Auditoría.
- **Reglas de negocio clave:** RB-01 a RB-10 (disponibilidad de recursos, autorización docente para alumnos, bloqueo por préstamos vencidos, estado de recursos, etc.).
- **Requerimientos no funcionales:** seguridad (HTTPS, contraseñas hasheadas, sesiones), auditoría (log de acciones críticas), disponibilidad (horario laboral 7:00–22:00, 99%), rendimiento (<2 segundos en consultas), escalabilidad (hasta 2,000 usuarios activos), mantenibilidad (capas claras).
- **Restricción del equipo:** estudiantes con tiempo limitado de desarrollo.

A continuación se presentan tres alternativas de arquitectura, seguidas de una recomendación fundamentada.

---

## 2. Alternativa 1 — Arquitectura monolítica modular

### 2.1 Funcionamiento general

Toda la aplicación se desarrolla como un único despliegue (un solo ejecutable o paquete) que contiene internamente todos los módulos funcionales bien separados por paquetes o capas. Existe una única base de datos relacional compartida por todos los módulos. El usuario interactúa a través de una interfaz web que consume la lógica de negocio expuesta internamente por el mismo proceso.

### 2.2 Componentes principales

| Componente | Descripción |
|------------|-------------|
| **Interfaz de usuario (Web)** | Aplicación web responsiva (páginas server-side renderizadas o SPA ligera) que atiende a los cuatro roles humanos. |
| **Capa de presentación / Controladores** | Recibe peticiones HTTP, valida entradas y coordina respuestas. |
| **Módulo Usuarios** | Gestión de cuentas, roles, autenticación y autorización (RF-01). |
| **Módulo Inventario** | Alta, consulta, edición y baja lógica de recursos; estados y categorías (RF-02). |
| **Módulo Préstamos** | Creación de solicitudes, ciclo de vida del préstamo, estados (RF-03, RF-04). |
| **Módulo Autorizaciones** | Flujo de aprobación/rechazo de solicitudes de alumnos por docentes (RF-03). |
| **Módulo Entregas/Devoluciones** | Confirmación física de entrega y recepción por el encargado (RF-04). |
| **Módulo Equipos dañados** | Registro de condición, cambio de estado a dañado/en mantenimiento (RF-04). |
| **Módulo Historial / Auditoría** | Log de acciones críticas, reportes de vencimientos y morosidad (RF-05, RNF-09). |
| **Motor de reglas de negocio** | Validaciones RB-01 a RB-10 ejecutadas de forma centralizada. |
| **Base de datos relacional** | Única base de datos con todas las tablas (usuarios, recursos, préstamos, solicitudes, log de auditoría, etc.). |

### 2.3 Comunicación entre componentes

- Toda la comunicación es **intraproceso**: llamadas directas a métodos/funcciones dentro del mismo proceso y espacio de memoria.
- La interfaz web se comunica con los controladores mediante HTTP.
- Los controladores invocan servicios de dominio y repositorios que acceden a la misma base de datos mediante transacciones ACID.
- El motor de reglas de negocio se invoca sincrónicamente antes de persistir cualquier cambio de estado (ej. impedir préstamo de recurso no disponible, exigir autorización docente para alumnos).

### 2.4 Ventajas

- **Desarrollo rápido:** no hay que coordinar despliegues ni contratos entre servicios separados.
- **Despliegue simple:** un solo artefacto, un solo servidor, una sola base de datos.
- **Consistencia de datos:** transacciones ACID garantizan integridad entre módulos (crítico para RB-08: un recurso solo tiene un préstamo activo a la vez).
- **Depuración sencilla:** stack trace completo, sin llamadas de red entre servicios.
- **Menor infraestructura:** reduce costos y complejidad operativa, adecuado para un equipo de estudiantes.

### 2.5 Desventajas

- **Acoplamiento temporal:** un error en cualquier módulo puede afectar el despliegue completo.
- **Escalado vertical limitado:** para crecer hay que replicar toda la aplicación, no solo el módulo con más carga.
- **Dificultad para adoptar tecnologías diferentes por módulo:** todos comparten el mismo stack tecnológico.
- **Riesgo de "big ball of mud":** si no se mantienen los límites de módulo, el código puede volverce desordenado con el tiempo.

### 2.6 Complejidad de implementación

**Baja.** Es la alternativa más rápida de implementar para un equipo pequeño con tiempo limitado. No requiere infraestructura distribuida ni orquestación de contenedores.

### 2.7 Posibilidades de crecimiento

- Puede soportar hasta 2,000 usuarios activos (RNF-08) con escalado vertical del servidor y optimización de consultas SQL.
- La modularidad interna permite extraer módulos hacia servicios independientes en el futuro si el sistema crece mucho (extracción progresiva).
- Ideal para el alcance MVP definido en el análisis.

### 2.8 Necesidades de infraestructura

- 1 servidor web / servidor de aplicaciones (IIS, Apache, Node.js, etc.).
- 1 base de datos relacional (SQL Server, PostgreSQL, MySQL).
- 1 entorno de ejecución del lenguaje elegido.
- Opcional: proxy reverso y certificado SSL para HTTPS.

---


---

## 3. Alternativa 2 — Arquitectura cliente-servidor organizada por capas

### 3.1 Funcionamiento general

La aplicación se organiza en capas lógicas bien definidas que se comunican entre sí de manera secuencial: la capa de presentación (cliente web) habla con la capa de aplicación/servicios (servidor), y esta a su vez habla con la capa de datos (base de datos). Cada capa tiene una responsabilidad clara y no salta capas (ej. la presentación no accede directamente a la base de datos). Puede implementarse como un monolito por capas o como servicios por capa desplegados por separado.

### 3.2 Componentes principales

| Capa | Componentes | Descripción |
|------|-------------|-------------|
| **Presentación (Cliente)** | Navegador web, interfaz de usuario (HTML/CSS/JS o framework frontend) | Interfaz para los cuatro roles. Envía peticiones HTTP al servidor. |
| **Aplicación / Servicios (Servidor)** | Controladores, servicios de negocio, validaciones, DTOs | Orquesta flujos de autorización, préstamos, entregas; aplica reglas de negocio RB-01 a RB-10. |
| **Acceso a datos (Repositorios)** | Repositorios, mapeadores ORM, scripts SQL | CRUD de usuarios, recursos, préstamos, solicitudes, log de auditoría. |
| **Datos (Base de datos)** | Base de datos relacional | Almacenamiento persistente de todas las entidades. |

### 3.3 Comunicación entre componentes

- **Cliente → Servidor:** peticiones HTTP (REST o endpoints de páginas server-side) con JSON o datos de formulario.
- **Servidor → Base de datos:** llamadas mediante capa de acceso a datos (ORM o SQL directo), dentro de transacciones cuando es necesario.
- Las capas se comunican de forma **síncrona** y secuencial. La capa de presentación nunca accede directamente a la base de datos.

### 3.4 Ventajas

- **Separación de preocupaciones:** cada capa tiene una responsabilidad clara, lo que facilita el trabajo en equipo (unos pueden trabajar en frontend, otros en backend).
- **Más organizado que un monolito sin estructura:** las capas obligan a un orden lógico.
- **Fácil de probar por capas:** se pueden escribir pruebas unitarias para servicios de negocio sin tocar la interfaz ni la base de datos.
- **Mejor mantenibilidad:** cambios en la base de datos solo afectan la capa de acceso a datos; cambios en la interfaz solo afectan la presentación.

### 3.5 Desventajas

- **Acoplamiento entre capas:** la capa de aplicación depende directamente de la capa de datos; cambios profundos en el modelo de datos pueden propagarse.
- **Escalado granular limitado:** si la carga aumenta solo en la lógica de negocio, se debe escalar toda la capa de aplicación, no solo un módulo específico.
- **Un punto de falla central:** si el servidor de aplicación cae, toda la aplicación queda inoperativa.

### 3.6 Complejidad de implementación

**Baja-media.** Requiere disciplina para respetar los límites de capa y no saltarlas, pero no implica infraestructura distribuida ni contratos entre servicios independientes.

### 3.7 Posibilidades de crecimiento

- Puede soportar 2,000 usuarios activos con escalado horizontal de la capa de aplicación (varios servidores detrás de un balanceador de carga) y una base de datos central optimizada.
- Sirve como buen puente si más adelante se quiere migrar a microservicios, ya que las capas ya están conceptualizadas.

### 3.8 Necesidades de infraestructura

- 1 o más servidores de aplicación (capa de servicios).
- 1 base de datos relacional centralizada.
- Opcional: balanceador de carga si se escalan múltiples servidores de aplicación.
- Certificado SSL para HTTPS.

---

---

## 4. Alternativa 3 — Arquitectura basada en microservicios

### 4.1 Funcionamiento general

El sistema se descompone en servicios independientes, cada uno responsable de un dominio específico (usuarios, inventario, préstamos, autorizaciones, entregas, auditoría, notificaciones). Cada servicio es desplegable de forma independiente y puede tener su propia base de datos o esquema separado. Los servicios se comunican entre sí mediante llamadas de red (REST/gRPC) o eventos. Un API Gateway expone una única entrada al exterior para la interfaz web.

### 4.2 Componentes principales

| Componente | Descripción |
|------------|-------------|
| **API Gateway** | Punto de entrada único para la interfaz web; enruta peticiones al servicio correspondiente y maneja autenticación. |
| **Servicio Usuarios** | Gestión de cuentas, roles y autenticación (RF-01). |
| **Servicio Inventario** | Catálogo de recursos, estados, categorías (RF-02). |
| **Servicio Préstamos** | Ciclo de vida de préstamos y solicitudes (RF-03, RF-04). |
| **Servicio Autorizaciones** | Aprobación/rechazo de solicitudes de alumnos (RF-03). |
| **Servicio Entregas/Devoluciones** | Confirmación física por encargado (RF-04). |
| **Servicio Equipos dañados** | Registro de condición y cambio de estado a dañado/en mantenimiento. |
| **Servicio Auditoría / Notificaciones** | Log de acciones, alertas de vencimiento, reportes (RF-05, RNF-09, RF-06). |
| **Base de datos por servicio** | Cada servicio tiene su propia BD o esquema aislado (patrón Database per Service). |
| **Message broker (opcional)** | Colas de eventos para comunicación asíncrona entre servicios (ej. préstamo vencido → notificación). |

### 4.3 Comunicación entre componentes

- **Cliente → API Gateway:** HTTP/REST.
- **API Gateway → Servicios:** HTTP/REST o gRPC, síncrono.
- **Servicio → Servicio:** llamadas REST sincrónicas o eventos asíncronos mediante message broker (ej. cuando un préstamo se vence, se publica un evento para notificar).
- **Servicio → Base de datos:** acceso directo a su propia BD. Para consultas que cruzan servicios se usa el patrón Saga o consultas agregadas en el gateway.

### 4.4 Ventajas

- **Escalabilidad independiente:** cada servicio puede escalarse horizontalmente según su carga (ej. el servicio de Préstamos en épocas de exámenes).
- **Tecnologías heterogéneas:** cada equipo puede elegir el stack más adecuado para su servicio.
- **Despliegues independientes:** se puede actualizar un servicio sin detener todo el sistema.
- **Aislamiento de fallas:** un error en el servicio de Notificaciones no detiene el servicio de Préstamos.

### 4.5 Desventajas

- **Alta complejidad operativa:** requiere contenedores, orquestación, service discovery, balanceo, monitoreo distribuido y gestión de múltiples bases de datos.
- **Consistencia eventual:** las transacciones ACID entre servicios son difíciles; se requiere compensación (Sagas) para reglas como RB-08 (un recurso, un préstamo activo).
- **Testing distribuido:** pruebas de integración entre servicios son más complejas y lentas.
- **Latencia de red:** múltiples llamadas de red entre servicios aumentan el tiempo de respuesta.

### 4.6 Complejidad de implementación

**Alta.** No es adecuada para un equipo pequeño de estudiantes con tiempo limitado. Requiere conocimientos de DevOps, contenedores, orquestación y patrones de integración distribuida.

### 4.7 Posibilidades de crecimiento

- Excelente escalabilidad horizontal y crecimiento a largo plazo.
- Ideal para sistemas con muchos equipos, grandes volúmenes de datos y alta concurrencia.
- Sobre-dimensionado para el alcance MVP de LabControl (5,000 recursos, 10,000 préstamos, 2,000 usuarios).

### 4.8 Necesidades de infraestructura

- Plataforma de contenedores (Docker).
- Orquestador (Kubernetes, Docker Swarm o similar).
- API Gateway (Kong, NGINX, Traefik, etc.).
- Múltiples bases de datos (una por servicio o esquemas aislados).
- Message broker (RabbitMQ, Kafka, etc.).
- Service discovery, balanceador de carga, monitoreo distribuido (Prometheus, Grafana, ELK).
- Certificados SSL y gestión de secretos.

---


---

## 5. Comparativa de alternativas

| Criterio | Monolítica modular | Cliente-servidor por capas | Microservicios |
|----------|-------------------|----------------------------|----------------|
| **Complejidad de implementación** | Baja | Baja-media | Alta |
| **Tiempo de desarrollo** | Rápido | Medio | Lento |
| **Despliegue** | Un solo artefacto | Capas (opcionalmente separadas) | Múltiples servicios independientes |
| **Infraestructura** | Mínima (1 servidor + 1 BD) | Media (servidor de app + BD) | Alta (contenedores, orquestador, gateway, broker) |
| **Escalabilidad** | Vertical | Horizontal por capas | Horizontal por servicio |
| **Consistencia de datos** | ACID (transacciones simples) | ACID (por capa) | Eventual (Sagas, compensación) |
| **Adecuado para estudiantes con tiempo limitado** | ✅ Sí | ⚠️ Parcialmente | ❌ No |

---

## 6. Recomendación de arquitectura

**Se recomienda la Arquitectura monolítica modular (Alternativa 1)** para el desarrollo de LabControl.

### Justificación

1. **Equipo de estudiantes con tiempo limitado:** La monolítica modular es la alternativa más rápida de desarrollar y desplegar. No requiere coordinar contratos entre servicios, ni infraestructura distribuida, ni conocimientos avanzados de DevOps. Esto permite al equipo enfocarse en implementar correctamente las reglas de negocio (RB-01 a RB-10) y los flujos de actores (matriz_actores.md) en lugar de luchar con la complejidad operativa.

2. **Consistencia de datos crítica:** LabControl requiere integridad fuerte entre módulos. Por ejemplo, RB-08 establece que un recurso solo puede tener un préstamo activo a la vez, y RB-02 exige que una solicitud de alumno no avance sin autorización docente. Una única base de datos con transacciones ACID garantiza estas reglas de forma sencilla y confiable, algo que en microservicios requeriría patrones complejos (Sagas) y consistencia eventual.

3. **Infraestructura mínima:** Con un solo servidor y una base de datos relacional, el proyecto puede desplegarse en un entorno académico con recursos limitados, cumpliendo RNF-05 (disponibilidad 99% en horario laboral) y RNF-03 (seguridad con HTTPS).

4. **Escalabilidad suficiente para el MVP:** El alcance inicial prevé hasta 5,000 recursos, 10,000 préstamos y 2,000 usuarios activos (RNF-02, RNF-08). Una arquitectura monolítica bien diseñada puede soportar esta carga con escalado vertical y optimización de consultas SQL. Si en el futuro el sistema crece más allá, la modularidad interna permite extraer módulos hacia servicios independientes de forma progresiva.

5. **Mantenibilidad:** Al organizar el código en módulos claramente delimitados (Usuarios, Inventario, Préstamos, Autorizaciones, Entregas/Devoluciones, Equipos dañados, Historial/Auditoría) dentro de un mismo despliegue, se obtiene buena parte de los beneficios de la separación de preocupaciones sin la complejidad de microservicios.

### Cuando reconsiderar otras alternativas

- **Cliente-servidor por capas:** si el equipo prefiere una separación más estricta entre frontend y backend para trabajar en paralelo, esta es una opción válida, aunque agrega cierta complejidad sin beneficios mayores para el alcance actual.
- **Microservicios:** solo si en versiones futuras el sistema crece significativamente (muchos más usuarios, múltiples campus, necesidades de escalado por módulo) y el equipo cuenta con capacidades de DevOps.

---


## 7. Diagrama de arquitectura recomendada (Monolítica modular)

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#0078d4', 'primaryTextColor': '#fff', 'primaryBorderColor': '#0078d4', 'lineColor': '#333', 'secondaryColor': '#f0f0f0', 'tertiaryColor': '#fff'}}}%%
graph TB
    %% Actores externos
    A[Alumno]:::actor
    D[Docente]:::actor
    E[Encargado de laboratorio]:::actor
    AD[Administrador]:::actor

    %% Interfaz
    UI[Interfaz Web Responsiva]:::ui

    %% Capa de aplicación monolítica
    subgraph Monolito_LabControl ["Monolito LabControl"]
        direction TB
        subgraph Presentacion ["Capa de Presentación"]
            C1[Controladores / Rutas HTTP]
        end
        subgraph Negocio ["Capa de Negocio"]
            M1[Módulo Usuarios]
            M2[Módulo Inventario]
            M3[Módulo Préstamos]
            M4[Módulo Autorizaciones]
            M5[Módulo Entregas/Devoluciones]
            M6[Módulo Equipos dañados]
            M7[Motor de reglas RB-01 a RB-10]
        end
        subgraph Datos ["Capa de Acceso a Datos"]
            R1[Repositorio Usuarios]
            R2[Repositorio Recursos]
            R3[Repositorio Préstamos]
            R4[Repositorio Solicitudes]
            R5[Repositorio Log de Auditoría]
        end
    end

    %% Base de datos
    BD[(Base de Datos Relacional<br/>Usuarios, Recursos, Préstamos,<br/>Solicitudes, Log de Auditoría)]:::db

    %% Sistema Backend (procesos automáticos)
    SB[Sistema / Backend<br/>Vencimientos, Alertas, Auditoría]:::system

    %% Relaciones actores -> interfaz
    A --> UI
    D --> UI
    E --> UI
    AD --> UI

    %% Interfaz -> Monolito
    UI --> C1

    %% Dentro del monolito
    C1 --> M1
    C1 --> M2
    C1 --> M3
    C1 --> M4
    C1 --> M5
    C1 --> M6
    M1 --> R1
    M2 --> R2
    M3 --> R3
    M4 --> R3
    M5 --> R3
    M5 --> R2
    M6 --> R2
    M7 -.-> M3
    M7 -.-> M2

    %% Capa de datos -> BD
    R1 --> BD
    R2 --> BD
    R3 --> BD
    R4 --> BD
    R5 --> BD

    %% Sistema backend -> BD y Monolito
    SB --> BD
    SB -.-> M7

    %% Estilos
    classDef actor fill:#e1f5fe,stroke:#01579b,stroke-width:2px;
    classDef ui fill:#fff3e0,stroke:#e65100,stroke-width:2px;
    classDef db fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px;
    classDef system fill:#f3e5f5,stroke:#4a148c,stroke-width:2px;

    linkStyle default stroke-width:2px,fill:none,stroke:#333;
```

### Descripción del diagrama

- **Actores externos:** Alumno, Docente, Encargado de laboratorio y Administrador interactúan únicamente con la Interfaz Web.
- **Interfaz Web:** punto de entrada único para todos los usuarios humanos. Se comunica con la capa de presentación del monolito mediante HTTP.
- **Monolito LabControl:** contiene internamente todos los módulos funcionales bien separados (Usuarios, Inventario, Préstamos, Autorizaciones, Entregas/Devoluciones, Equipos dañados, Motor de reglas de negocio y capa de acceso a datos).
- **Base de Datos Relacional:** única base de datos compartida por todos los módulos, garantizando consistencia transaccional (ACID) de las reglas de negocio.
- **Sistema / Backend:** procesos automáticos (identificación de préstamos vencidos, generación de alertas, escritura de log de auditoría) que operan sobre la base de datos y el motor de reglas.

---

## 8. Próximos pasos tras la aprobación de la arquitectura

1. Definir la pila tecnológica (lenguaje, framework, base de datos, ORM).
2. Diseñar el modelo de datos (Entidad-Relación) derivado de los actores, módulos y reglas de negocio.
3. Diseñar los diagramas de casos de uso y de secuencia por módulo.
4. Planificar los sprints de desarrollo considerando el tiempo disponible del equipo.

> Archivo generado y guardado en `docs/PROPUESTA_ARQUITECTURA.md`. Quedo a la espera de tus comentarios antes de continuar con el diseño del modelo de datos.

---

## 9. Justificación del descarte de microservicios y aclaración de arquitectura híbrida

### 9.1 Respuestas sobre la alternativa de microservicios (por qué se descarta)

**P1. ¿Qué servicios independientes necesitaríamos realmente?**
En LabControl tendríamos que crear al menos 7 servicios: Usuarios, Inventario, Préstamos, Autorizaciones, Entregas/Devoluciones, Equipos dañados y Auditoría/Notificaciones. Cada uno con su propio despliegue, configuración y ciclo de vida.

**P2. ¿Qué datos administraría cada servicio?**
Cada servicio tendría su propia base de datos o esquema aislado (Database per Service):
- Usuarios: cuentas, roles, credenciales.
- Inventario: recursos, categorías, estados, ubicaciones.
- Préstamos: solicitudes, préstamos activos, vencimientos.
- Autorizaciones: aprobaciones/rechazos de docentes.
- Entregas/Devoluciones: confirmaciones físicas, notas de condición.
- Equipos dañados: historial de daños, mantenimiento.
- Auditoría: log de acciones críticas.

**P3. ¿Cómo se comunicarían?**
Mediante llamadas HTTP/REST o gRPC síncronas entre servicios, y eventos asíncronos mediante un message broker (ej. RabbitMQ) para notificaciones (préstamo vencido → alerta). Se necesitaría un API Gateway como punto de entrada único.

**P4. ¿Qué sucede si uno de ellos deja de funcionar (ej. cae el servicio de Inventario mientras se crea un préstamo)?**
El préstamo no podría validar si el recurso está disponible (RB-01/RB-04), porque la consulta a Inventario fallaría. Se requeriría lógica de reintentos, circuit breakers y posiblemente transacciones compensatorias (Saga) para deshacer acciones parciales. Esto añade mucha complejidad para validar una regla simple que en un monolito es una consulta SQL dentro de la misma transacción.

**P5. ¿Necesitaríamos un API Gateway?**
Sí, es prácticamente obligatorio en microservicios para evitar que el frontend conozca la dirección de cada servicio y para centralizar autenticación, enrutamiento y posiblemente rate limiting.

**P6. ¿Vale la pena la complejidad para este proyecto?**
No. El sistema maneja un solo dominio universitario con un volumen esperado moderado (5,000 recursos, 10,000 préstamos, 2,000 usuarios). Las reglas de negocio requieren consistencia fuerte (un recurso no puede tener dos préstamos activos simultáneos), lo cual es trivial con una BD relacional única y muy costoso con microservicios (consistencia eventual, Sagas, compensaciones). El equipo es pequeño (máximo dos personas) con tiempo limitado, por lo que la complejidad operativa de microservicios (contenedores, orquestación, service discovery, monitoreo distribuido, múltiples BD) no aporta beneficio real.

### 9.2 Combinación de arquitectura monolítica modular + frontend SPA + API REST + capas de backend

La arquitectura **monolítica modular** no excluye tener un frontend separado ni capas internas en el backend. Se combina de la siguiente manera:

- **Frontend (SPA):** Una aplicación de página única (React, Vue, Angular, etc.) que se ejecuta en el navegador del usuario y consume una API REST. No forma parte del despliegue del monolito en el sentido de compartir proceso, pero sí es parte de la misma aplicación lógica.
- **Backend monolítico modular:** Un único proceso servidor que contiene internamente las capas organizadas lógicamente:
  - **Capa de rutas/controladores:** expone los endpoints REST que consume la SPA.
  - **Capa de servicios:** contiene la lógica de negocio por módulo (Usuarios, Inventario, Préstamos, etc.) y aplica las reglas RB-01 a RB-10.
  - **Capa de acceso a datos (repositorios):** accede a la única base de datos relacional mediante transacciones ACID.
- **Comunicación:** La SPA envía peticiones HTTP/REST al backend monolítico. El backend las procesa internamente mediante llamadas entre capas (intraproceso) y responde con JSON.

Esta combinación ofrece lo mejor de ambos mundos: separación clara entre frontend y backend (permite trabajar en paralelo y eventualmente cambiar el frontend sin tocar el backend), pero sin la complejidad operativa de servicios independientes. El backend sigue siendo un solo despliegue, una sola base de datos y transacciones ACID simples.

---


---

## Decisión del equipo

- **Aceptamos la arquitectura monolítica modular**, con backend organizado en capas (rutas/controladores, servicios, acceso a datos) y un frontend separado que se comunica mediante API REST.
- **Rechazamos microservicios** porque el sistema maneja un solo dominio con transacciones que deben ser consistentes (un recurso no puede prestarse dos veces), el equipo es de máximo dos personas con tiempo limitado, y la infraestructura (API Gateway, varias bases de datos, comunicación entre servicios, Kubernetes) agregaría complejidad sin beneficio real para el volumen esperado.
- **Kubernetes no se utilizará;** Docker queda como opción solo para la base de datos.

---

