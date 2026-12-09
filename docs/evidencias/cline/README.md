# Evidencias de interacción con Cline

Capturas tomadas en Visual Studio Code durante el desarrollo de LabControl, en orden cronológico (9 de diciembre de 2026).
El detalle de los prompts y las respuestas está en [`../../INTERACCIONES_CLINE.md`](../../INTERACCIONES_CLINE.md).

| Captura | Fase | Qué muestra |
|---|---|---|
| `00_entorno_node_git_versiones.png` | Preparación | Versiones de Node.js y Git instaladas |
| `01_fase1_analisis_respuesta_inicio.png` | 1 · Análisis | Respuesta de Cline al Prompt 1 (en modo Plan no puede escribir archivos) |
| `01b_fase1_comando_linux_rechazado.png` | 1 · Análisis | Cline propone un comando de Linux; el equipo lo **rechaza** por estar en Windows |
| `02` a `06_fase1_analisis_*.png` | 1 · Análisis | Descripción, objetivos, alcance, RF, RNF, reglas de negocio, riesgos, glosario y criterios |
| `07`, `08_fase1_aprobacion_guardado_*.png` | 1 · Análisis | El equipo aprueba y Cline guarda `ANALISIS_PROBLEMA.md` por partes |
| `09_fase1_analisis_completado.png` | 1 · Análisis | Resumen final: 210 líneas y 10 secciones |
| `10_fase2_matriz_actores_propuesta.png` | 2 · Actores | Primera matriz: 6 actores y 8 conflictos (CF-01 a CF-08) |
| `11_fase2_gobernanza_respuestas.png` | 2 · Gobernanza | Respuestas a las 7 preguntas de gobernanza del equipo |
| `12_fase2_correcciones_del_equipo.png` | 2 · Gobernanza | **Correcciones del equipo**: el docente sí solicita préstamos y se elimina el Auditor |
| `13_fase3_arquitectura_propuesta.png` | 3 · Arquitectura | Tres alternativas; Cline recomienda el monolito modular |
| `14_fase3_cuestionamiento_microservicios.png` | 3 · Arquitectura | Respuestas a las preguntas sobre microservicios y decisión del equipo |
| `15_fase4_stack_propuesta.png` | 4 · Stack | Stack propuesto y tecnologías descartadas |
| `16_fase4_stack_aprobado_con_ajustes.png` | 4 · Stack | **Ajustes del equipo**: Docker (3307), JavaScript, Vite, bcrypt y `.env` |
| `16b_fase5_plan_inicial_47_tareas.png` | 5 · Plan | Primera versión del plan: 47 tareas |
| `16c_fase5_plan_revisado_29_tareas.png` | 5 · Plan | Plan revisado por el equipo: 29 tareas y criterios verificados |
| `16d_fase6_limite_modelo_gratuito.png` | 6 · Ejecución | Se agota el límite del modelo gratuito y se cambia a Gemini |
| `17_fase6_T1.01_plan_de_ejecucion_gemini.png` | 6 · Ejecución | Cline (Gemini) explica cómo implementará la T1.01 |
| `18_fase6_T1.01_backend_respondiendo.png` | 6 · Ejecución | Verificación manual: el backend responde en `localhost:3000` |
| `18b_fase6_T1.01_completada.png` | 6 · Ejecución | Informe de la T1.01 completada |

## Observación sobre la validación de la IA
En la captura `01`, dentro de la descripción formal del problema, Cline insertó por error la palabra en chino **"不明确"** ("poco claro"). El equipo lo detectó al revisar el documento y lo corrigió por "indefinición" en `docs/ANALISIS_PROBLEMA.md`. Es un ejemplo de por qué el resultado del agente se revisa antes de aprobarlo y no se acepta automáticamente.
