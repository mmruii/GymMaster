# Research: Panel de Administración

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Cloud Function callable para cambio de rol

**Decision**: Cloud Function callable `changeUserRole(data: { targetUid: string, newRole: "admin"|"usuario" })`. Flujo interno:
1. Verificar `context.auth?.token.role === "admin"` → si no, lanzar `functions.https.HttpsError("permission-denied", ...)`
2. Verificar `context.auth.uid !== data.targetUid` → si no, lanzar `HttpsError("invalid-argument", ...)`
3. `await admin.auth().setCustomUserClaims(data.targetUid, { role: data.newRole })`
4. `await admin.firestore().doc(`usuarios/${data.targetUid}`).update({ rol: data.newRole })`
5. Retornar `{ success: true }`

**Rationale**: `setCustomUserClaims` solo está disponible en Firebase Admin SDK (servidor). La función callable permite al cliente invocarla de forma segura. La validación del Custom Claim del caller dentro de la función garantiza que solo un admin puede ejecutarla.
**Alternatives considered**: Trigger en Firestore (`onDocumentUpdated`) — rechazado; el cambio de rol ocurre en segundo plano sin confirmación inmediata; riesgo de inconsistencia si el trigger falla silenciosamente.

---

## Decisión 2 — Actualización simultánea de Custom Claim + campo `rol` en Firestore

**Decision**: Pasos 3 y 4 de la Cloud Function se ejecutan con `await Promise.all([setCustomUserClaims(...), firestoreUpdate(...)])` para paralelizarlos.
**Rationale**: Ambas operaciones son independientes entre sí; ejecutarlas en paralelo reduce el tiempo total de la operación. Si una falla, la función retorna error al cliente que puede reintentar.
**Alternatives considered**: Secuencial (primero Custom Claim, luego Firestore) — aceptable pero más lento. Transaction — no aplica (Firebase Admin SDK no soporta transacciones entre Auth Custom Claims y Firestore en una sola operación atómica).

---

## Decisión 3 — Listado de usuarios: query a colección `usuarios` con paginación

**Decision**: Query Firestore: `query(collection(db, "usuarios"), orderBy("fechaAlta", "asc"), limit(20))` con paginación usando `startAfter(lastDoc)`. Regla Firestore: `allow read: if request.auth.token.role == "admin"`.
**Rationale**: Permite al admin ver todos los usuarios. Paginación de 20 en 20 para no sobrecargar la UI ni hacer lecturas masivas. Ordenado por `fechaAlta` asc (los usuarios más antiguos primero).
**Alternatives considered**: `listUsers()` del Admin SDK — solo disponible en servidor (Cloud Function), añade complejidad innecesaria. Sin paginación — rechazado; el sistema puede tener muchos usuarios.

---

## Decisión 4 — Redirect "Ver rutinas": pasar `selectedUserId` via state de react-router

**Decision**: Al hacer clic en "Ver rutinas", navegar a `/rutinas` con `navigate("/rutinas", { state: { selectedUserId: uid } })`. En `Rutinas.jsx`, leer `location.state?.selectedUserId` para pre-seleccionar el usuario en el selector.
**Rationale**: No expone el uid en la URL (evita bookmarks directos a rutinas de otros usuarios). La página de Rutinas ya tiene el selector de usuario para admin; solo necesita el uid inicial.
**Alternatives considered**: URL param (`/rutinas?uid=...`) — rechazado; expone el uid en la barra de URL y en el historial del navegador. sessionStorage — rechazado; más complejo y requiere limpieza manual.

---

## Decisión 5 — Propagación del nuevo Custom Claim al cliente post-cambio de rol

**Decision**: Documentar en la UI que el usuario afectado necesita cerrar e iniciar sesión para que el nuevo rol tome efecto (~1 hora para el refresco automático del token). No se implementa lógica de forzar el refresco.
**Rationale**: Firebase tokens se refrescan automáticamente cada ~1 hora. Forzar el refresco requeriría `user.getIdToken(true)` del lado del usuario afectado, lo cual es imposible desde la sesión del admin. La spec establece este comportamiento (Clarifications).
**Alternatives considered**: Forzar `signOut` del usuario afectado vía Admin SDK (`revokeRefreshTokens`) — rechazado; cierra la sesión abruptamente sin notificación al usuario, mala UX. No documentar — rechazado; el admin podría confundirse si el cambio no se refleja inmediatamente.
