# Research: Registro de usuarios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Escritura del documento Firestore post-registro: ¿`setDoc` o `addDoc`?

**Decision**: `setDoc(doc(db, "usuarios", user.uid), { ... })`
**Rationale**: `setDoc` con el uid del usuario como ID del documento garantiza que el path sea `usuarios/{uid}`, requerido por la constitución (Principio VI) y por las reglas Firestore (ownership por uid en el path). `addDoc` generaría un ID aleatorio, rompiendo la estructura canónica.
**Alternatives considered**: `addDoc` — rechazado; genera ID aleatorio incompatible con la estructura de reglas Firestore basada en `request.auth.uid`.

---

## Decisión 2 — Timestamp de servidor para `fechaAlta`

**Decision**: `serverTimestamp()` de Firestore en el campo `fechaAlta`
**Rationale**: Usar el timestamp del servidor garantiza consistencia y no depende del reloj del cliente (que puede estar desincronizado). Requisito implícito de la spec (timestamp de servidor).
**Alternatives considered**: `new Date()` del cliente — rechazado; puede ser manipulado o estar desincronizado.

---

## Decisión 3 — Manejo del fallo de escritura Firestore post-Auth

**Decision**: Reintentar la escritura hasta 2 veces con `async/await` + try/catch. Si falla tras 2 intentos, mostrar error descriptivo. El flujo de reparación ocurre en el siguiente login (spec 004 FR-009).
**Rationale**: La spec define explícitamente máximo 2 reintentos (FR-009). El usuario permanece con sesión activa de Auth aunque el documento de Firestore no exista; el login lo detectará y completará la escritura.
**Alternatives considered**: Rollback (eliminar cuenta de Auth si Firestore falla) — rechazado; `deleteUser` puede también fallar, dejando un estado aún más inconsistente. La reparación en el próximo login es más robusta.

---

## Decisión 4 — Regla Firestore para forzar `rol: "usuario"` en registro

**Decision**: Regla `allow create: if request.auth != null && request.auth.uid == userId && request.resource.data.rol == "usuario" && request.resource.data.keys().hasOnly(["email","rol","fechaAlta"])` en `match /usuarios/{userId}`
**Rationale**: Impide que el cliente envíe un rol distinto de "usuario" o campos adicionales no permitidos. Es la fuente de verdad de seguridad (Principio IV).
**Alternatives considered**: Solo validación en frontend — rechazado; cualquier usuario podría manipular la llamada a Firestore desde DevTools.

---

## Decisión 5 — Persistencia de sesión post-registro

**Decision**: Firebase SDK configura automáticamente persistencia LOCAL después de `createUserWithEmailAndPassword`. No requiere configuración adicional.
**Rationale**: Consistente con la decisión de spec 004 (B2: sesión persiste al cerrar navegador). Firebase SDK usa `browserLocalPersistence` por defecto en navegadores.
**Alternatives considered**: Configuración explícita de `setPersistence` — innecesaria; el default de Firebase es LOCAL en navegadores.
