# UX Checklist: Home / Dashboard

**Purpose**: Validar la calidad y completitud de los requisitos de experiencia de usuario, jerarquía visual, estados de carga, diferenciación por rol y comportamiento de datos en el dashboard post-login.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Está especificado el formato de presentación de "la última rutina modificada" (¿solo nombre, solo fecha, nombre + fecha, hace X días)? [Completeness, Gap — Spec §FR-003]
- [ ] CHK002 — ¿Están definidos los datos que se muestran en el estado vacío (0 rutinas) con suficiente detalle para implementar sin ambigüedad (texto, ilustración, CTA)? [Completeness, Spec §FR-005 / US1 escenario 4]
- [ ] CHK003 — ¿Las estadísticas globales del admin (total usuarios, total rutinas) tienen su fuente de datos especificada (consulta en tiempo real vs estadística pre-calculada)? [Completeness, Gap — Spec §Clarifications / FR-008]
- [ ] CHK004 — ¿El "acceso visible al panel de administración" (US2 escenario 2) especifica el elemento UI (botón, menú, enlace) y su ubicación en la jerarquía? [Completeness, Gap — Spec §US2 escenario 2]
- [ ] CHK005 — ¿El "acceso directo a la sección Rutinas" (FR-004) especifica el elemento UI y su ubicación? [Completeness, Gap — Spec §FR-004]

## Claridad de Requisitos

- [ ] CHK006 — ¿"Información contextual del usuario" en el Resumen está completamente definida con los campos exactos que se muestran (email, rol, ¿nombre, fechaAlta)? [Clarity, Spec §Resumen / FR-001]
- [ ] CHK007 — ¿El comportamiento cuando la carga de datos del resumen falla (Casos borde) especifica qué partes de Home siguen mostrándose y cuáles no? [Clarity, Spec §Casos borde]
- [ ] CHK008 — ¿"No se garantiza reflejo inmediato al recargar sin un nuevo login" (US2 escenario 5) está expresado como requisito explícito del comportamiento esperado, no solo como nota técnica? [Clarity, Spec §US2 escenario 5 / Clarifications]
- [ ] CHK009 — ¿"Estadísticas globales" para admin especifica si incluyen usuarios con rol admin, solo usuarios con rol "usuario", o todos? [Clarity, Gap — Spec §Clarifications]

## Consistencia de Requisitos

- [ ] CHK010 — ¿El hecho de que el admin no tiene rutinas propias es consistente entre Home (FR-002/003 solo para rol "usuario") y spec 005 (admin ve selector directamente)? [Consistency — cross-spec 005/007]
- [ ] CHK011 — ¿El acceso al panel admin desde Home (FR-009) es consistente con los requisitos de acceso directo definidos en spec 008? [Consistency — cross-spec 007/008]
- [ ] CHK012 — ¿Los datos de resumen mostrados en Home (cantidad de rutinas, última modificada) usan los mismos campos que los documentados en spec 005? [Consistency — cross-spec 005/007]

## Cobertura de Escenarios

- [ ] CHK013 — ¿Está definido el comportamiento de Home cuando los datos del resumen están cargando (loading state) antes de que lleguen de Firestore? [Coverage, Gap — Spec §Casos borde]
- [ ] CHK014 — ¿Está cubierto el escenario en que el admin tiene 0 usuarios en el sistema (plataforma recién desplegada)? [Coverage, Edge Case, Gap]
- [ ] CHK015 — ¿Está definido qué ve el admin si las estadísticas globales no pueden calcularse (error de permisos Firestore)? [Coverage, Exception Flow, Gap]
- [ ] CHK016 — ¿Está cubierto el caso de un usuario cuyo documento `usuarios/{uid}` no tiene el campo `rol` (estado inconsistente)? [Coverage, Edge Case, Gap]
- [ ] CHK017 — ¿El escenario de cambio de rol activo (usuario ve contenido de admin o viceversa sin cerrar sesión) tiene requisitos explícitos de comportamiento? [Coverage, Spec §Clarifications]

## Jerarquía Visual y Accesibilidad

- [ ] CHK018 — ¿Los requisitos definen la jerarquía visual entre el saludo, el rol, el resumen de datos y los accesos directos? [Non-Functional, Gap]
- [ ] CHK019 — ¿Hay requisitos de accesibilidad para los elementos de navegación de Home (contraste, ARIA, foco por teclado)? [Non-Functional, Gap]
- [ ] CHK020 — ¿Están especificados los requisitos para el comportamiento responsivo de Home (mobile vs desktop)? [Non-Functional, Gap]

## Dependencias y Supuestos

- [ ] CHK021 — ¿Está documentado el supuesto de que el resumen de rutinas en Home es eventual (puede estar desactualizado brevemente) o consistente fuerte? [Assumption, Gap]
- [ ] CHK022 — ¿La dependencia de spec 005 para obtener los datos de resumen (última rutina modificada, total) está explícitamente documentada en las dependencias de spec 007? [Dependency, Spec §Depende de]

## Notas

Dominio: Experiencia de usuario del dashboard post-login.
Profundidad: Estándar.
Audiencia: Diseñador / revisor de PR / implementador frontend.
Foco principal: formato de presentación de datos sin especificar, fuente de estadísticas globales,
jerarquía visual no definida, cobertura de estados de error y carga.
