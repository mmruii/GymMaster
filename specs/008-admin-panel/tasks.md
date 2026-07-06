# Tasks: Panel de Administración

**Input**: `specs/008-admin-panel/` — plan.md, spec.md, data-model.md, contracts/
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Estructura del panel y ruta protegida por rol admin.

- [ ] T001 Crear `src/pages/AdminPanel.jsx` como componente vacío (`src/pages/AdminPanel.jsx`)
- [ ] T002 Agregar ruta `/admin` en `src/App.jsx` dentro de `<ProtectedRoute allowedRoles={["admin"]}>` (`src/App.jsx`)
- [ ] T003 Extender `src/services/admin.js` con función stub `changeUserRole(targetUid, newRole)` (`src/services/admin.js`)

**Checkpoint**: Login con usuario regular → navegar a `/admin` → redirigido a `/home`; login con admin → `/admin` renderiza

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Reglas Firestore para listado/update de usuarios y Cloud Function callable de cambio de rol.

- [ ] T004 Actualizar `firestore.rules`: agregar `allow list` en `match /usuarios/{userId}` solo para Custom Claim `role == "admin"`; agregar `allow update` que excluye el campo `rol` para escrituras desde el cliente — **Constitution IV** (`/firestore.rules`)
- [ ] T005 Verificar en Emulator que usuario regular no puede hacer query sobre la colección `usuarios`; admin sí puede
- [ ] T006 Verificar en Emulator que ningún cliente (incluyendo admin) puede hacer `update` del campo `rol` directamente en `usuarios/{uid}`
- [ ] T007 Implementar Cloud Function callable `changeUserRole` en `functions/index.js`:
  - Verifica `context.auth.token.role === "admin"` → `HttpsError("permission-denied")` si falla
  - Verifica `context.auth.uid !== data.targetUid` → `HttpsError("invalid-argument")` si son iguales
  - `Promise.all([admin.auth().setCustomUserClaims(...), firestoreDoc.update({ rol: newRole })])`
  - Retorna `{ success: true }` (`functions/index.js`) — **Constitution III**
- [ ] T008 Verificar en emulador que `changeUserRole` rechaza: (a) caller sin Custom Claim admin, (b) caller intentando cambiar su propio rol, (c) `newRole` inválido

**Checkpoint**: `changeUserRole` funciona en emulador: actualiza Custom Claim Y campo `rol` en Firestore simultáneamente

---

## Phase 3: User Story 1 — Listado de usuarios (P1) 🎯 MVP

**Goal**: Admin ve todos los usuarios con email, rol y fechaAlta.

**Independent Test**: Login con admin → `/admin` muestra listado de todos los usuarios registrados con los 3 campos; usuario regular no puede acceder.

### Firestore Rules — US1

- [ ] T009 [US1] Confirmar que la regla `allow list` de Phase 2 es suficiente para la query paginada por admin (test en Emulator)

### Implementación — US1

- [ ] T010 [US1] Implementar `getUsers()` en `src/services/admin.js`: query `collection(db, "usuarios")` con `orderBy("fechaAlta", "asc")` y `limit(20)` para paginación (`src/services/admin.js`)
- [ ] T011 [US1] Implementar `AdminPanel.jsx`: llama `getUsers()` al montar; renderiza listado de usuarios (`src/pages/AdminPanel.jsx`)
- [ ] T012 [US1] Crear `src/components/UserRow.jsx`: muestra email, rol actual, fechaAlta; con botones "Cambiar rol" y "Ver rutinas" (`src/components/UserRow.jsx`)
- [ ] T013 [US1] Deshabilitar botón "Cambiar rol" en `UserRow.jsx` cuando el uid de la fila coincide con `user.uid` del admin autenticado (protección en UX; Firestore rules y Cloud Function son la fuente de seguridad real) (`src/components/UserRow.jsx`)

**Checkpoint**: Escenarios 1 y 2 del quickstart.md; escenario 2 rechaza acceso de usuario regular

---

## Phase 4: User Story 2 — Cambio de rol (P2)

**Goal**: Admin puede cambiar el rol de cualquier otro usuario; Custom Claim y campo `rol` se actualizan.

**Independent Test**: Cambiar rol de usuario → cerrar sesión con ese usuario → iniciar sesión → `getIdTokenResult().claims.role` refleja el nuevo rol; campo `rol` en Firestore también actualizado.

### Implementación — US2

- [ ] T014 [US2] Implementar `changeUserRole(targetUid, newRole)` en `src/services/admin.js`: llama la Cloud Function callable `changeUserRole` con `httpsCallable(functions, "changeUserRole")` (`src/services/admin.js`)
- [ ] T015 [US2] Conectar botón "Cambiar rol" en `UserRow.jsx` a `ConfirmDialog.jsx` (reutilizado de spec 005) con mensaje de confirmación; al confirmar llamar `changeUserRole` (`src/components/UserRow.jsx`)
- [ ] T016 [US2] Actualizar el listado en `AdminPanel.jsx` tras cambio de rol exitoso: actualizar el rol en el estado local sin recargar todo el listado (`src/pages/AdminPanel.jsx`)
- [ ] T017 [US2] Manejar error de Cloud Function en `AdminPanel.jsx`: mostrar mensaje de error descriptivo; si la función retorna `HttpsError`, mostrar el mensaje de la excepción (`src/pages/AdminPanel.jsx`)
- [ ] T018 [US2] Mostrar nota informativa en la UI: "El nuevo rol tomará efecto en el próximo inicio de sesión del usuario afectado" (`src/pages/AdminPanel.jsx`)

**Checkpoint**: Escenarios 3, 4 y 5 del quickstart.md; escenario 5 confirma que el admin no puede cambiar su propio rol

---

## Phase 5: User Story 3 — Ver rutinas desde el panel (P3)

**Goal**: Botón "Ver rutinas" redirige a la sección Rutinas con el usuario pre-seleccionado.

**Independent Test**: Clic en "Ver rutinas" de usuario B → redirigido a `/rutinas` → selector muestra usuario B pre-seleccionado → rutinas de B visibles.

### Implementación — US3

- [ ] T019 [US3] Conectar botón "Ver rutinas" en `UserRow.jsx` a `navigate("/rutinas", { state: { selectedUserId: uid } })` (`src/components/UserRow.jsx`)
- [ ] T020 [US3] Actualizar `src/pages/Rutinas.jsx`: leer `location.state?.selectedUserId` al montar; si existe y `role === "admin"`, pre-seleccionar ese uid en el selector (`src/pages/Rutinas.jsx`)

**Checkpoint**: Escenario 6 del quickstart.md; selector de usuario pre-seleccionado con el uid correcto

---

## Phase 6: Polish & Cross-Cutting

- [ ] T021 [P] Agregar estado de carga en `AdminPanel.jsx` mientras se obtiene el listado (`src/pages/AdminPanel.jsx`)
- [ ] T022 [P] Agregar paginación básica en `AdminPanel.jsx`: botón "Cargar más" usando `startAfter(lastDoc)` si hay más de 20 usuarios (`src/pages/AdminPanel.jsx`, `src/services/admin.js`)
- [ ] T023 Verificar `firestore.rules` consolidado final: todas las reglas de specs 003–008 consistentes y sin regresiones (`/firestore.rules`)
- [ ] T024 Ejecutar escenarios 1–7 del `quickstart.md` completos; verificar escenario 7 (fallo de Cloud Function) en emulador
- [ ] T025 [P] Verificar que `functions/index.js` contiene todas las Cloud Functions: cascada (spec 005), contadores (spec 007) y `changeUserRole` (spec 008) sin conflictos (`functions/index.js`)

---

## Dependencies & Execution Order

- **Phase 1** → requiere todas las specs anteriores (003–007) completas
- **Phase 2** → depende de Phase 1; BLOQUEA US1, US2 y US3
- **Phase 3 (US1)** → depende de Phase 2
- **Phase 4 (US2)** → depende de Phase 3 (usa `UserRow.jsx`)
- **Phase 5 (US3)** → depende de Phase 3; independiente de US2
- **Phase 6** → depende de Phases 3–5

---

## Parallel Opportunities

- Phase 4 (US2) y Phase 5 (US3) pueden ejecutarse en paralelo una vez Phase 3 esté completa
- T021, T022 y T025 en Phase 6 pueden ejecutarse en paralelo

---

## Notes

- Total: 25 tareas
- La Cloud Function callable (T007) es el núcleo de esta spec; todas las demás tareas dependen de que funcione en el emulador
- `ConfirmDialog.jsx` y `navigate` con `state` son reutilizaciones de specs anteriores — no re-implementar
- `functions/index.js` acumula todas las Cloud Functions del proyecto; verificar que no hay colisiones de nombres (T025)
