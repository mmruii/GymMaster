# Research: Home / Dashboard

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Estadísticas globales: documento `stats/global` pre-calculado

**Decision**: Documento Firestore `stats/global` con campos `totalUsuarios: number` y `totalRutinas: number`. Actualizado por Cloud Functions (triggers en alta/baja de usuarios y rutinas). Home lo lee con `getDoc` una sola vez al montar (no listener en tiempo real).
**Rationale**: La decisión B7 establece contadores pre-calculados. Alternativa de query en tiempo real a colección completa sería costosa (Firestore cobra por lectura por documento) y podría ser lenta con muchos usuarios. El documento `stats/global` garantiza O(1) lecturas.
**Alternatives considered**: `getDocs(collection(db, "usuarios"))` para contar — rechazado por costo y performance. Listener en tiempo real en `stats/global` — aceptable pero innecesario; las estadísticas no necesitan actualizarse en tiempo real dentro de la sesión del admin.

---

## Decisión 2 — Cloud Functions para mantener `stats/global` actualizado

**Decision**: Dos triggers adicionales en `functions/index.js`:
- `onDocumentCreated("usuarios/{uid}")` → incrementa `stats/global.totalUsuarios`
- `onDocumentCreated("usuarios/{uid}/rutinas/{rutinaId}")` → incrementa `stats/global.totalRutinas`
- `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")` → decrementa `stats/global.totalRutinas`

Usando `FieldValue.increment(1)` / `FieldValue.increment(-1)` para operaciones atómicas.

**Rationale**: `FieldValue.increment` es atómico y no requiere transacciones. Previene condiciones de carrera cuando múltiples escrituras ocurren simultáneamente.
**Alternatives considered**: Transacciones en el cliente — rechazado; el cliente no debería tener permisos para modificar `stats/global`. Calcular en cada visita — rechazado por decisión B7.

---

## Decisión 3 — Resumen del usuario regular: query a `usuarios/{uid}/rutinas`

**Decision**: Para usuarios con rol "usuario": `getDocs(query(collection(db, `usuarios/${uid}/rutinas`), orderBy("fechaModificacion", "desc"), limit(1)))` para obtener la última rutina modificada + `size` del resultado completo (o un segundo `getCountFromServer` para el total).
**Rationale**: `getCountFromServer` (disponible en SDK v9.14+) es eficiente para obtener el total sin leer todos los documentos.
**Alternatives considered**: Leer todas las rutinas y contar en cliente — rechazado; ineficiente para usuarios con muchas rutinas.

---

## Decisión 4 — Lectura del Custom Claim para diferenciación de contenido

**Decision**: `user.getIdTokenResult()` al montar `Home.jsx`. El resultado `claims.role` determina qué componente (`UserDashboard` o `AdminDashboard`) se renderiza.
**Rationale**: Consistente con la decisión de spec 004 (research.md, Decisión 5). El Custom Claim es la fuente de verdad para roles (Principio III).
**Alternatives considered**: Leer campo `rol` del documento Firestore — rechazado; viola Principio III.

---

## Decisión 5 — Regla Firestore para `stats/global`

**Decision**: `match /stats/{document}` → `allow read: if request.auth.token.role == "admin"; allow write: if false;` (escritura solo desde Cloud Functions con Admin SDK, que bypasea las rules).
**Rationale**: Solo admins pueden leer estadísticas globales (Principio IV). Las Cloud Functions usan el Admin SDK, que bypasea las security rules, por lo que las escrituras desde Functions no necesitan `allow write`.
**Alternatives considered**: `allow read: if request.auth != null` — rechazado; usuarios regulares no deben ver estadísticas globales.
