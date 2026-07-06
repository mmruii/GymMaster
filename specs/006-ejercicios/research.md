# Research: ABM de Ejercicios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Actualización atómica de ejercicio + `fechaModificacion` de rutina padre

**Decision**: Usar `writeBatch` de Firestore: `batch.set(ejercicioRef, data)` + `batch.update(rutinaRef, { fechaModificacion: serverTimestamp() })`. Commit del batch en una sola operación.
**Rationale**: Garantiza que el ejercicio y el timestamp de la rutina se actualizan atómicamente. Si el batch falla, ninguno de los dos documentos cambia. Previene inconsistencias donde un ejercicio existe pero `fechaModificacion` no se actualizó.
**Alternatives considered**: Dos `await` secuenciales — rechazado; si el segundo falla, el estado queda inconsistente. `runTransaction` — más complejo de lo necesario para este caso (no hay lecturas previas condicionadas).

---

## Decisión 2 — Tipo de dato `peso` en Firestore: `number` (float)

**Decision**: Campo `peso` almacenado como `number` de JavaScript (equivalente a `float64` en Firestore). Valores válidos: `>= 0`. Acepta decimales (ej. `12.5`).
**Rationale**: La decisión B6 establece que `peso` acepta decimales. Firestore almacena numbers de JS como float64 nativamente. La regla Firestore valida `request.resource.data.peso >= 0 && request.resource.data.peso is number`.
**Alternatives considered**: `int` (enteros solamente) — rechazado por decisión B6. `string` — rechazado; imposible validar rango en rules con eficiencia.

---

## Decisión 3 — Ordenamiento de ejercicios: `orden` asc + desempate por `fechaCreacion` asc

**Decision**: No es posible hacer una query Firestore con `orderBy("orden").orderBy("fechaCreacion")` cuando `orden` es opcional (puede ser `null`/ausente). Estrategia: almacenar siempre `orden` (null si no se provee) y ordenar en cliente con `Array.sort()`: primero los que tienen `orden` no null por valor asc, luego los que tienen `orden` null por `fechaCreacion` asc.
**Rationale**: Firestore no permite ordenar campos mixtos null/non-null de forma eficiente. Para el volumen esperado (N ejercicios por rutina, sin límite definido pero típicamente < 20-30), ordenar en cliente es aceptable.
**Alternatives considered**: Dos queries separadas (con orden / sin orden) y merge — rechazado; más complejo y dos round-trips. Forzar `orden` siempre obligatorio — rechazado; la spec lo define como opcional.

---

## Decisión 4 — Validación de `repeticiones > 0` y `peso >= 0` en Firestore rules

**Decision**: Regla Firestore en `ejercicios/{ejercicioId}`: `request.resource.data.repeticiones is int && request.resource.data.repeticiones > 0 && request.resource.data.peso is number && request.resource.data.peso >= 0 && request.resource.data.nombre.trim() != ""`
**Rationale**: La constitución (Principio IV) exige estas validaciones en las reglas de Firestore como fuente de verdad, además de en el frontend. Garantiza que ningún ejercicio inválido puede persistirse aunque se manipule el cliente.
**Alternatives considered**: Solo validación en frontend — rechazado; viola Principio IV de la constitución.

---

## Decisión 5 — Timestamp `fechaCreacion` del ejercicio para desempate de `orden`

**Decision**: Almacenar `fechaCreacion: serverTimestamp()` en cada ejercicio al crearlo. No se actualiza en ediciones posteriores.
**Rationale**: Es el campo usado para desempatar cuando dos ejercicios tienen el mismo valor de `orden`. Debe ser inmutable después de la creación para garantizar un orden estable.
**Alternatives considered**: ID del documento como desempate — rechazado; los IDs de Firestore generados automáticamente son aleatorios, no reflejan orden de creación.
