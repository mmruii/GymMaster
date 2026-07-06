# Infrastructure Checklist: Validación de deploy mínimo (Fase 0)

**Purpose**: Validar la calidad y completitud de los requisitos de infraestructura, despliegue y configuración de entorno definidos en esta spec.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Está especificado qué campos/claves incluye el archivo `.env.example` (nombres exactos de las variables)? [Completeness, Gap — Spec §FR-006]
- [ ] CHK002 — ¿El documento de prueba de Firestore (lectura de validación) tiene su ruta/nombre especificado, o queda indefinido para el implementador? [Completeness, Gap — Spec §Clarifications]
- [ ] CHK003 — ¿Están documentados los comandos exactos de compilación y deploy esperados, o solo se enuncian las postcondiciones? [Completeness, Gap — Spec §FR-001/FR-002]
- [ ] CHK004 — ¿Están especificados los requisitos mínimos de entorno de desarrollo (versión de Node.js, npm/yarn, Firebase CLI)? [Completeness, Gap]
- [ ] CHK005 — ¿El requisito de "mensaje de configuración faltante" cuando las variables no están definidas especifica qué variables son las mínimas obligatorias? [Completeness, Spec §Casos borde]

## Claridad de Requisitos

- [ ] CHK006 — ¿"Advertencias bloqueantes" en FR-001 está definido con criterios objetivos (ej. exit code ≠ 0, errores de TypeScript, warnings de linting)? [Clarity, Spec §FR-001]
- [ ] CHK007 — ¿"Accesible públicamente" en FR-002 especifica qué protocolo y si aplica autenticación de hosting? [Clarity, Spec §FR-002]
- [ ] CHK008 — ¿El "mensaje de confirmación visible" de FR-003 tiene texto o formato sugerido, o queda abierto a interpretación? [Clarity, Spec §FR-003]
- [ ] CHK009 — ¿"Conexión OK" vs el mensaje de error específico de FR-005 tienen un formato de presentación definido (consola, UI, toast)? [Clarity, Spec §Clarifications / FR-005]
- [ ] CHK010 — ¿"Error críptico de runtime" en los casos borde tiene definición objetiva para distinguirlo de un error descriptivo válido? [Clarity, Spec §Casos borde]

## Consistencia de Requisitos

- [ ] CHK011 — ¿FR-004 (variables en `.env`) y FR-006 (`.gitignore`) son consistentes con el requisito de `.env.example` en FR-007? ¿No hay contradicción entre los tres? [Consistency, Spec §FR-004/006/007]
- [ ] CHK012 — ¿El escenario 4 de aceptación (lectura Firestore) y el caso borde de "Firestore falla" son consistentes en el comportamiento de la UI descrito? [Consistency, Spec §US1 escenario 4 y Casos borde]

## Cobertura de Escenarios

- [ ] CHK013 — ¿Están definidos los requisitos para el escenario en que el deploy falla a mitad de proceso (estado parcialmente desplegado)? [Coverage, Edge Case — Spec §Casos borde]
- [ ] CHK014 — ¿Está especificado el comportamiento cuando las reglas de Firestore deniegan la lectura de prueba (permisos insuficientes)? [Coverage, Edge Case, Gap]
- [ ] CHK015 — ¿El escenario de timeout (Firestore no responde) está contemplado en los requisitos? [Coverage, Edge Case, Gap]
- [ ] CHK016 — ¿Está cubierto el caso de deploy a un proyecto de Firebase incorrecto (variables apuntando a proyecto equivocado)? [Coverage, Edge Case, Gap]

## Requisitos No Funcionales

- [ ] CHK017 — ¿Hay un tiempo máximo de carga de la página de validación definido? [Non-Functional, Gap]
- [ ] CHK018 — ¿Están especificados los navegadores mínimos en los que debe funcionar la validación? [Non-Functional, Gap]

## Seguridad y Configuración

- [ ] CHK019 — ¿FR-005 y FR-006 especifican explícitamente que el `.env` nunca debe aparecer en `git log` ni en PRs, además del `.gitignore`? [Security, Spec §FR-005/006]
- [ ] CHK020 — ¿Está documentado que las credenciales de Firebase no deben exponerse en los mensajes de error mostrados en la UI? [Security, Spec §Clarifications]

## Dependencias y Supuestos

- [ ] CHK021 — ¿Está documentado el supuesto de que el proyecto Firebase (Auth + Firestore + Hosting) ya existe y está configurado antes de ejecutar el deploy? [Assumption, Gap]
- [ ] CHK022 — ¿La dependencia de GitHub Actions como paso posterior a Fase 1 está documentada de forma que no genera confusión con el alcance de Fase 0? [Dependency, Spec §Clarifications]

## Notas

Dominio: Infraestructura y despliegue.
Profundidad: Estándar.
Audiencia: Implementador / DevOps.
Foco principal: completitud de variables de entorno, criterios de éxito de la lectura Firestore
y cobertura de casos de fallo de infraestructura.
