# Architecture Checklist: Gimnasio Web — Índice maestro

**Purpose**: Validar la calidad, completitud y coherencia de los requisitos de arquitectura transversal definidos en el índice maestro y sus dependencias cross-spec.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Están documentados todos los campos de cada entidad del dominio (Usuario, Rutina, Ejercicio) incluyendo tipos de dato y restricciones de valor? [Completeness, Gap — Spec §Entidades]
- [ ] CHK002 — ¿La entidad Ejercicio tiene especificados los rangos válidos para `peso`, `repeticiones` y `series` en el índice maestro o referencia explícita a spec 006? [Completeness, Spec §Entidades]
- [ ] CHK003 — ¿El flujo del seeds script (creación de admin inicial) especifica qué campos escribe en `usuarios/{uid}` y qué Custom Claim asigna? [Completeness, Gap — Spec §Clarifications]
- [ ] CHK004 — ¿Está especificado qué ocurre si Fase 0 falla? ¿Puede Fase 1 iniciarse de todos modos o es un bloqueo absoluto? [Completeness, Gap — Spec §Orden de implementación]
- [ ] CHK005 — ¿Están documentados los criterios de "Fase 0 validada" que habilitan el inicio de Fase 1? [Completeness, Gap]

## Claridad de Requisitos

- [ ] CHK006 — ¿La tabla de dependencias entre specs usa lenguaje inequívoco (ej. "depende de" vs "puede coexistir con")? [Clarity, Spec §Orden de implementación]
- [ ] CHK007 — ¿El término "fuera de alcance global" es suficientemente preciso para que no haya ambigüedad sobre funcionalidades limítrofes (ej. búsqueda de rutinas)? [Clarity, Spec §Fuera de alcance]
- [ ] CHK008 — ¿La frase "mismo UX que usuario regular más selector" en la Clarification sobre admin+rutinas está cuantificada con criterios de diseño específicos? [Clarity, Spec §Clarifications]

## Consistencia entre Specs

- [ ] CHK009 — ¿La tabla de permisos admin (leer/crear/editar/eliminar) cross-spec está documentada en el índice maestro como referencia única, o cada spec la define de forma independiente (riesgo de drift)? [Consistency, Gap]
- [ ] CHK010 — ¿El índice maestro documenta explícitamente que el admin nunca tiene rutinas propias, de modo que las specs 005, 007 y 008 puedan referenciar esta fuente? [Consistency, Spec §Clarifications]
- [ ] CHK011 — ¿Las prioridades (P0–P4) en la tabla de specs son consistentes con el orden de implementación definido en el diagrama de dependencias? [Consistency, Spec §Specs atómicas]

## Cobertura de Escenarios

- [ ] CHK012 — ¿Están definidos los requisitos para el estado de la aplicación cuando ningún usuario está registrado aún (sistema recién desplegado, sin datos)? [Coverage, Edge Case, Gap]
- [ ] CHK013 — ¿El índice documenta qué pasa si el seeds script se ejecuta más de una vez (idempotencia)? [Coverage, Edge Case, Gap]
- [ ] CHK014 — ¿El índice cubre el escenario en que hay un único admin y ese admin está siendo modificado por sí mismo? [Coverage, Edge Case — ver spec 008]

## Requisitos No Funcionales

- [ ] CHK015 — ¿Están especificados requisitos de rendimiento globales (ej. tiempos de carga máximos) en el índice maestro, o solo en specs individuales? [Non-Functional, Gap]
- [ ] CHK016 — ¿Hay requisitos de accesibilidad (WCAG o equivalente) definidos a nivel global? [Non-Functional, Gap]
- [ ] CHK017 — ¿Los requisitos de soporte de navegadores están documentados? [Non-Functional, Gap]

## Dependencias y Supuestos

- [ ] CHK018 — ¿Está documentado el supuesto de que Firebase Authentication y Firestore siempre están disponibles (sin requisito de modo offline)? [Assumption, Spec §Constitution Constraints implícito]
- [ ] CHK019 — ¿La dependencia de Firebase Admin SDK (para Custom Claims) está documentada como requisito de infraestructura en el índice? [Dependency, Gap]
- [ ] CHK020 — ¿El índice documenta que `.env.example` es la única fuente de documentación de variables de entorno requeridas? [Assumption, Gap]

## Trazabilidad

- [ ] CHK021 — ¿Cada spec atómica referencia el índice maestro como fuente de las reglas cross-spec (permisos admin, roles, entidades)? [Traceability, Gap]
- [ ] CHK022 — ¿Las clarificaciones del índice maestro están reflejadas en las specs correspondientes (003, 004, 005, 007, 008)? [Traceability, Spec §Clarifications]

## Notas

Dominio: Arquitectura transversal.
Profundidad: Estándar.
Audiencia: Revisor de PR / tech lead.
Este checklist complementa `requirements.md` (ya existente) focalizándose en
coherencia cross-spec, entidades del dominio y supuestos arquitecturales globales.
