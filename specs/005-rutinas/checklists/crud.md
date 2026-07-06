# CRUD Checklist: ABM de Rutinas

**Purpose**: Validar la calidad, completitud y precisión de los requisitos de creación, lectura, actualización y eliminación de rutinas, incluyendo permisos por rol y comportamiento de datos derivados.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Está especificada la longitud máxima permitida para el nombre de una rutina? [Completeness, Gap — Spec §US1 escenario 2]
- [ ] CHK002 — ¿Está especificada la longitud máxima para la descripción de una rutina (¿es obligatoria o puede estar vacía)? [Completeness, Gap — Spec §US1]
- [ ] CHK003 — ¿Están documentados todos los campos del documento `rutinas/{rutinaId}`: nombre, descripcion, fechaCreacion, fechaModificacion, uid propietario, ¿otros? [Completeness, Gap — Spec §Entidades]
- [ ] CHK004 — ¿El tipo y formato de `fechaModificacion` (timestamp del servidor, ISO string) está especificado? [Completeness, Gap — Spec §US3 escenario 3]
- [ ] CHK005 — ¿Está documentado si la eliminación de una rutina es física (se borra el documento) o lógica (se marca como eliminada)? [Completeness, Gap — Spec §US4]
- [ ] CHK006 — ¿Los campos y criterios de ordenamiento del listado ("más reciente a más antigua") referencian `fechaCreacion` o `fechaModificacion`? [Completeness, Spec §US2 escenario 1]

## Claridad de Requisitos

- [ ] CHK007 — ¿"Más reciente a más antigua" en el listado (US2 escenario 1) está definido objetivamente: ¿por `fechaCreacion` o `fechaModificacion`? [Clarity, Spec §US2 escenario 1]
- [ ] CHK008 — ¿"Cualquier cambio en sus ejercicios actualiza `fechaModificacion`" (Clarifications) especifica que es un timestamp del servidor (no del cliente)? [Clarity, Spec §Clarifications]
- [ ] CHK009 — ¿"Confirmación antes de eliminar" (US4 escenario 1) describe el tipo de confirmación: modal, diálogo nativo, campo de texto?) [Clarity, Spec §US4 escenario 1]
- [ ] CHK010 — ¿"El admin no puede editar nombre/descripción" (Clarifications) está reflejado en los FR como una restricción explícita, no solo en las Clarifications? [Clarity, Spec §FR-009]

## Consistencia de Requisitos

- [ ] CHK011 — ¿La restricción de admin "leer + eliminar rutinas ajenas, no editar" es consistente entre esta spec (FR-009), spec 006 y spec 008? [Consistency — cross-spec 005/006/008]
- [ ] CHK012 — ¿El comportamiento del selector de usuario para admin (US5 escenario 1: sin listado propio) es consistente con lo documentado en spec 007 (home admin sin rutinas propias)? [Consistency — cross-spec 005/007]
- [ ] CHK013 — ¿La actualización de `fechaModificacion` al agregar/editar/eliminar un ejercicio (spec 005) es consistente con los requisitos de spec 006 sobre ejercicios? [Consistency — cross-spec 005/006]

## Cobertura de Escenarios

- [ ] CHK014 — ¿Está definido el comportamiento cuando el admin selecciona un usuario sin rutinas en el selector? [Coverage, Edge Case, Gap — Spec §US5]
- [ ] CHK015 — ¿Están definidos los requisitos para la paginación o scroll infinito cuando el número de rutinas es grande? [Coverage, Edge Case, Gap — Spec §US2]
- [ ] CHK016 — ¿Está cubierto el caso de fallo de red durante la eliminación de una rutina (confirmación dada pero operación fallida)? [Coverage, Exception Flow, Gap — Spec §US4]
- [ ] CHK017 — ¿Está definido el comportamiento si dos sesiones del mismo usuario intentan eliminar la misma rutina simultáneamente? [Coverage, Edge Case, Gap]
- [ ] CHK018 — ¿El escenario de eliminar una rutina que ya tiene ejercicios especifica que los subcolecciones de ejercicios también se eliminan? [Coverage, Spec §US4 escenario 2]

## Seguridad y Permisos

- [ ] CHK019 — ¿Las reglas Firestore que impiden a un usuario leer rutinas ajenas están documentadas en la spec (no solo asumidas)? [Security, Gap — Spec §US2 escenario 2]
- [ ] CHK020 — ¿Las reglas Firestore que permiten al admin eliminar rutinas ajenas pero no editarlas están documentadas explícitamente? [Security, Spec §FR-009]
- [ ] CHK021 — ¿Está especificado que un usuario no puede crear rutinas en el path de otro usuario manipulando el cliente? [Security, Gap]

## Requisitos No Funcionales

- [ ] CHK022 — ¿Hay un tiempo máximo de respuesta para las operaciones de escritura (crear/editar/eliminar)? [Non-Functional, Gap]
- [ ] CHK023 — ¿Están definidos los requisitos de estado de carga (loading states) para el listado y para operaciones de escritura? [Non-Functional, Gap]

## Notas

Dominio: CRUD de rutinas con diferenciación por rol.
Profundidad: Estándar.
Audiencia: Implementador / revisor de PR.
Foco principal: campos del documento no exhaustivos, criterio de ordenación ambiguo,
cobertura de errores de red en eliminación y comportamiento del admin sin datos propios.
