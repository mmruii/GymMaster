# CRUD Checklist: ABM de Ejercicios

**Purpose**: Validar la calidad, completitud y precisión de los requisitos de creación, lectura, actualización y eliminación de ejercicios dentro de una rutina.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Están documentados los tipos de dato de todos los campos del documento ejercicio: nombre (string), peso (number/float), repeticiones (int), series (int), orden (int)? [Completeness, Gap — Spec §Entidades/FR-002]
- [ ] CHK002 — ¿El rango válido de `peso` especifica si acepta decimales (ej. 12.5 kg) o solo enteros? [Completeness, Gap — Spec §US1 escenario 1]
- [ ] CHK003 — ¿El rango válido de `series` (campo opcional) tiene un mínimo definido cuando se provee (> 0)? [Completeness, Gap — Spec §US1]
- [ ] CHK004 — ¿Está especificada la longitud máxima del campo `nombre` del ejercicio? [Completeness, Gap]
- [ ] CHK005 — ¿Está documentado si los campos `series` y `orden` pueden actualizarse a vacío/nulo una vez que fueron establecidos? [Completeness, Gap — Spec §US2]
- [ ] CHK006 — ¿El impacto de agregar/editar/eliminar un ejercicio sobre `fechaModificacion` de la rutina padre está documentado en esta spec con referencia explícita a spec 005? [Completeness, Spec §Clarifications cross-ref]

## Claridad de Requisitos

- [ ] CHK007 — ¿"Peso ≥ 0" en US1 escenario 1 especifica que el valor 0 es válido (ej. ejercicio con peso corporal)? [Clarity, Spec §US1 escenario 1 / US1 escenario 3]
- [ ] CHK008 — ¿"Número opcional" para el campo `orden` especifica qué valor almacena cuando no se provee (null, 0, ausente del documento)? [Clarity, Spec §Clarifications]
- [ ] CHK009 — ¿"Si hay duplicados en `orden`, se desempata por fecha de creación" está completamente definido: ¿ascendente o descendente, y de qué fecha? [Clarity, Spec §Clarifications]
- [ ] CHK010 — ¿"Confirmación antes de eliminar un ejercicio" (US3 escenario 1) describe el mecanismo de confirmación con la misma especificidad que spec 005? [Clarity, Spec §US3 escenario 1]
- [ ] CHK011 — ¿"El mismo mensaje de error que en la creación" (US2 escenario 3) especifica explícitamente qué mensaje es, o solo lo referencia implícitamente? [Clarity, Spec §US2 escenario 3]

## Consistencia de Requisitos

- [ ] CHK012 — ¿Las validaciones de `peso` y `repeticiones` en creación y edición son simétricas (mismos rangos, mismos mensajes de error)? [Consistency, Spec §US1 escenarios 3-4 vs US2 escenarios 1-3]
- [ ] CHK013 — ¿La restricción de admin "solo lectura en ejercicios ajenos" (Clarifications) está reflejada en los FR con un ítem explícito, no solo en Clarifications? [Consistency, Spec §FR-008]
- [ ] CHK014 — ¿El comportamiento de edición de `orden` es consistente con el comportamiento de creación cuando hay duplicados? [Consistency, Spec §Clarifications]

## Cobertura de Escenarios

- [ ] CHK015 — ¿Está definido el comportamiento cuando se elimina un ejercicio y era el único en la rutina (rutina queda con 0 ejercicios)? [Coverage, Edge Case, Gap — Spec §US3]
- [ ] CHK016 — ¿Está cubierto el escenario de fallo de red durante la eliminación de un ejercicio (confirmación dada pero operación fallida)? [Coverage, Exception Flow, Gap]
- [ ] CHK017 — ¿Están definidos los requisitos para el límite máximo de ejercicios por rutina (¿existe un límite?)? [Coverage, Edge Case, Gap]
- [ ] CHK018 — ¿Está documentado el comportamiento de la lista de ejercicios cuando `orden` tiene todos los valores en null (¿qué criterio de ordenación aplica?)? [Coverage, Edge Case, Spec §Clarifications]
- [ ] CHK019 — ¿Está cubierto el escenario de edición de un ejercicio perteneciente a una rutina que fue eliminada concurrentemente? [Coverage, Edge Case, Gap]

## Seguridad y Permisos

- [ ] CHK020 — ¿Las reglas Firestore que impiden al admin escribir ejercicios ajenos están documentadas en la spec? [Security, Spec §FR-008]
- [ ] CHK021 — ¿Las validaciones de `peso ≥ 0` y `repeticiones > 0` están documentadas tanto en formulario cliente como en reglas Firestore? [Security, Spec §US1 escenarios 3-4]
- [ ] CHK022 — ¿Está especificado que un usuario no puede escribir ejercicios en la subcolección de rutinas de otro usuario? [Security, Gap]

## Requisitos No Funcionales

- [ ] CHK023 — ¿Hay requisitos de estado de carga (loading states) para la lista de ejercicios y para las operaciones de escritura? [Non-Functional, Gap]
- [ ] CHK024 — ¿El comportamiento de la interfaz durante una operación de escritura pendiente (botón deshabilitado, spinner) está especificado? [Non-Functional, Gap]

## Notas

Dominio: CRUD de ejercicios dentro de rutinas.
Profundidad: Estándar.
Audiencia: Implementador / revisor de PR.
Foco principal: tipos y rangos de campos incompletos, ambigüedad en orden con duplicados,
cobertura de errores de red en eliminación y comportamiento con lista vacía.
