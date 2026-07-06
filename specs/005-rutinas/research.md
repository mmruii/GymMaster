# Research: ABM de Rutinas

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Eliminación en cascada de ejercicios: Cloud Function `onDocumentDeleted`

**Decision**: Cloud Function con trigger `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")` que lee la subcolección `ejercicios` y los elimina en batch (máximo 500 documentos por batch).
**Rationale**: Firestore no elimina subcolecciones automáticamente al borrar el documento padre. El trigger `onDocumentDeleted` es el mecanismo estándar de Firebase para este patrón. El batch garantiza atomicidad y eficiencia.
**Alternatives considered**: Cliente borra ejercicios uno a uno antes de borrar la rutina — rechazado; no atómico (fallo a mitad deja ejercicios huérfanos). `writeBatch` desde el cliente — rechazado; requiere leer toda la subcolección en el cliente, costoso y propenso a timeouts en rutinas con muchos ejercicios.

---

## Decisión 2 — Actualización de `fechaModificacion`: timestamp de servidor

**Decision**: Usar `serverTimestamp()` de Firestore en cada `update` del documento de rutina que incluya `fechaModificacion`.
**Rationale**: Garantiza consistencia del timestamp independientemente del reloj del cliente. La spec establece explícitamente "timestamp del servidor".
**Alternatives considered**: `new Date()` del cliente — rechazado; puede ser manipulado o desincronizado.

---

## Decisión 3 — Orden del listado: query con `orderBy("fechaCreacion", "desc")`

**Decision**: Query de Firestore: `query(collection(db, `usuarios/${uid}/rutinas`), orderBy("fechaCreacion", "desc"))`.
**Rationale**: La decisión B5 establece orden por `fechaCreacion` descendente. Requiere un índice compuesto si se combina con otros filtros, pero para esta query simple Firestore lo gestiona automáticamente.
**Alternatives considered**: Ordenar en el cliente — rechazado; ineficiente para listas grandes; no escala.

---

## Decisión 4 — Validación de nombre no vacío (solo espacios): `trim()` en frontend + regla Firestore

**Decision**: En el frontend, aplicar `.trim()` antes de enviar y rechazar si resulta vacío. En Firestore rules: `request.resource.data.nombre.trim() != ""` (Firestore rules v2 soporta `trim()`).
**Rationale**: La spec establece que nombres con solo espacios se tratan como vacíos. Doble validación: UX en el cliente + fuente de verdad en rules (Principio IV).
**Alternatives considered**: Solo validación en cliente — rechazado; no es la fuente de verdad. Regex en rules — menos legible que `trim()`.

---

## Decisión 5 — Selector de usuario para admin: query sin filtro de uid

**Decision**: Para admin, query: `collectionGroup` sobre `rutinas` no aplica por la estructura jerárquica. En cambio: listar usuarios (`getUsers`) → seleccionar uno → query `usuarios/{selectedUid}/rutinas`.
**Rationale**: La estructura `usuarios/{uid}/rutinas/{rutinaId}` no permite una query directa cross-uid sin `collectionGroup`. Dado que el admin selecciona un usuario específico, la query por uid es más eficiente y sigue el modelo de datos establecido.
**Alternatives considered**: `collectionGroup("rutinas")` — rechazado; devuelve todas las rutinas de todos los usuarios a la vez, costoso y complejo de paginar.
