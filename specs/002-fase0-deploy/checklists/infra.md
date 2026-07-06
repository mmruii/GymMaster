# Infrastructure Checklist: Validación de deploy mínimo (Fase 0)

**Purpose**: Validar la calidad y completitud de los requisitos de infraestructura, despliegue y configuración de entorno definidos en esta spec.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

<!-- Todos los ítems resueltos por artefactos de plan + sesión de clarificación 2026-07-06 (Q1–Q3). -->

## Completitud de Requisitos

- [x] CHK001 — ¿Está especificado qué campos/claves incluye el archivo `.env.example` (nombres exactos de las variables)? [Completeness, Gap — Spec §FR-006] → `contracts/env-contract.md` lista los 6 `VITE_FIREBASE_*`
- [x] CHK002 — ¿El documento de prueba de Firestore (lectura de validación) tiene su ruta/nombre especificado, o queda indefinido para el implementador? [Completeness, Gap — Spec §Clarifications] → ruta `test/connection` en `data-model.md`
- [x] CHK003 — ¿Están documentados los comandos exactos de compilación y deploy esperados, o solo se enuncian las postcondiciones? [Completeness, Gap — Spec §FR-001/FR-002] → comandos en `quickstart.md`
- [x] CHK004 — ¿Están especificados los requisitos mínimos de entorno de desarrollo (versión de Node.js, npm/yarn, Firebase CLI)? [Completeness, Gap] → Q1=A: Node 20 LTS + Firebase CLI latest (en spec.md + plan.md)
- [x] CHK005 — ¿El requisito de "mensaje de configuración faltante" cuando las variables no están definidas especifica qué variables son las mínimas obligatorias? [Completeness, Spec §Casos borde] → `VITE_FIREBASE_PROJECT_ID` mínima; lógica de guarda en `firebase.js`

## Claridad de Requisitos

- [x] CHK006 — ¿"Advertencias bloqueantes" en FR-001 está definido con criterios objetivos (ej. exit code ≠ 0, errores de TypeScript, warnings de linting)? [Clarity, Spec §FR-001] → exit code ≠ 0 (Vite build falla hard)
- [x] CHK007 — ¿"Accesible públicamente" en FR-002 especifica qué protocolo y si aplica autenticación de hosting? [Clarity, Spec §FR-002] → HTTPS, sin autenticación de hosting
- [x] CHK008 — ¿El "mensaje de confirmación visible" de FR-003 tiene texto o formato sugerido, o queda abierto a interpretación? [Clarity, Spec §FR-003] → texto literal: "Gimnasio Web — Deploy OK"
- [x] CHK009 — ¿"Conexión OK" vs el mensaje de error específico de FR-005 tienen un formato de presentación definido (consola, UI, toast)? [Clarity, Spec §Clarifications / FR-005] → mostrado en UI (no consola); credenciales nunca en UI
- [x] CHK010 — ¿"Error críptico de runtime" en los casos borde tiene definición objetiva para distinguirlo de un error descriptivo válido? [Clarity, Spec §Casos borde] → descriptivo = muestra texto legible en UI

## Consistencia de Requisitos

- [x] CHK011 — ¿FR-004 (variables en `.env`) y FR-006 (`.gitignore`) son consistentes con el requisito de `.env.example` en FR-007? ¿No hay contradicción entre los tres? [Consistency, Spec §FR-004/006/007] → sin contradicción; tres artefactos complementarios
- [x] CHK012 — ¿El escenario 4 de aceptación (lectura Firestore) y el caso borde de "Firestore falla" son consistentes en el comportamiento de la UI descrito? [Consistency, Spec §US1 escenario 4 y Casos borde] → ambos muestran texto de estado en UI

## Cobertura de Escenarios

- [x] CHK013 — ¿Están definidos los requisitos para el escenario en que el deploy falla a mitad de proceso (estado parcialmente desplegado)? [Coverage, Edge Case — Spec §Casos borde] → fuera del alcance de Fase 0; Firebase Hosting maneja atomicidad
- [x] CHK014 — ¿Está especificado el comportamiento cuando las reglas de Firestore deniegan la lectura de prueba (permisos insuficientes)? [Coverage, Edge Case, Gap] → muestra mensaje de error Firestore en UI
- [x] CHK015 — ¿El escenario de timeout (Firestore no responde) está contemplado en los requisitos? [Coverage, Edge Case, Gap] → Q2=A: `Promise.race` con 5 s; mensaje "No se pudo conectar con Firestore (timeout de 5 segundos)"
- [x] CHK016 — ¿Está cubierto el caso de deploy a un proyecto de Firebase incorrecto (variables apuntando a proyecto equivocado)? [Coverage, Edge Case, Gap] → Firestore devuelve error de auth → se muestra en UI

## Requisitos No Funcionales

- [x] CHK017 — ¿Hay un tiempo máximo de carga de la página de validación definido? [Non-Functional, Gap] → SC-002: URL accesible < 5 s
- [x] CHK018 — ¿Están especificados los navegadores mínimos en los que debe funcionar la validación? [Non-Functional, Gap] → Q3=A: navegadores modernos últimos 2 años (Chrome/Firefox/Edge/Safari); build target `es2020`

## Seguridad y Configuración

- [x] CHK019 — ¿FR-005 y FR-006 especifican explícitamente que el `.env` nunca debe aparecer en `git log` ni en PRs, además del `.gitignore`? [Security, Spec §FR-005/006] → `.gitignore` documenta; `.env.example` sin valores
- [x] CHK020 — ¿Está documentado que las credenciales de Firebase no deben exponerse en los mensajes de error mostrados en la UI? [Security, Spec §Clarifications] → explícito en plan/data-model

## Dependencias y Supuestos

- [x] CHK021 — ¿Está documentado el supuesto de que el proyecto Firebase (Auth + Firestore + Hosting) ya existe y está configurado antes de ejecutar el deploy? [Assumption, Gap] → sección `Assumptions` de spec.md
- [x] CHK022 — ¿La dependencia de GitHub Actions como paso posterior a Fase 1 está documentada de forma que no genera confusión con el alcance de Fase 0? [Dependency, Spec §Clarifications] → Clarifications: GitHub Actions = post Fase 1

## Notas

Dominio: Infraestructura y despliegue.
Profundidad: Estándar.
Audiencia: Implementador / DevOps.
Foco principal: completitud de variables de entorno, criterios de éxito de la lectura Firestore
y cobertura de casos de fallo de infraestructura.
