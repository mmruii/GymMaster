# Tasks: Home / Dashboard

**Input**: `specs/007-home/` — plan.md, spec.md, data-model.md, contracts/firestore-rules.md
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Estructura del dashboard y Cloud Functions para contadores globales.

- [ ] T001 Crear `src/pages/Home.jsx` como componente que lee el Custom Claim `role` del contexto y renderiza `UserDashboard` o `AdminDashboard` según el rol (`src/pages/Home.jsx`)
- [ ] T002 [P] Crear `src/components/UserDashboard.jsx` como componente vacío (`src/components/UserDashboard.jsx`)
- [ ] T003 [P] Crear `src/components/AdminDashboard.jsx` como componente vacío (`src/components/AdminDashboard.jsx`)
- [ ] T004 Crear `src/services/stats.js` con funciones stub: `getUserSummary(uid)` y `getGlobalStats()` (`src/services/stats.js`)

**Checkpoint**: `npm run dev`; `/home` renderiza sin errores; el componente correcto se selecciona según el rol del token

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Regla Firestore para `stats/global` y Cloud Functions de contadores inicializadas.

- [ ] T005 Actualizar `firestore.rules`: agregar `match /stats/{document}` con `allow read: if request.auth.token.role == "admin"` y `allow write: if false` — **Constitution IV** (`/firestore.rules`)
- [ ] T006 Verificar en Emulator que usuario regular no puede leer `stats/global`; admin sí puede
- [ ] T007 Inicializar documento `stats/global` con `{ totalUsuarios: 0, totalRutinas: 0 }` en Firestore (Emulator o script seed)
- [ ] T008 Agregar Cloud Function `onUserCreated` en `functions/index.js`: trigger `onDocumentCreated("usuarios/{uid}")` → `FieldValue.increment(1)` en `stats/global.totalUsuarios` (`functions/index.js`)
- [ ] T009 [P] Agregar Cloud Function `onRutinaCreated` en `functions/index.js`: trigger `onDocumentCreated("usuarios/{uid}/rutinas/{rutinaId}")` → `FieldValue.increment(1)` en `stats/global.totalRutinas` (`functions/index.js`)
- [ ] T010 [P] Agregar Cloud Function `onRutinaDeleted` en `functions/index.js` (complementa la de cascada de spec 005): `FieldValue.increment(-1)` en `stats/global.totalRutinas` (`functions/index.js`)
- [ ] T011 Verificar en emulador que los triggers incrementan/decrementan `stats/global` correctamente al crear/eliminar rutinas

**Checkpoint**: `stats/global` se actualiza automáticamente; regla Firestore protege el documento

---

## Phase 3: User Story 1 — Dashboard del usuario regular (P1) 🎯 MVP

**Goal**: Usuario ve email, rol, cantidad de rutinas y última modificada; acceso rápido a Rutinas.

**Independent Test**: Login con usuario regular con 2 rutinas → Home muestra email, "usuario", cantidad correcta de rutinas y nombre de la última modificada; sin acceso al panel admin.

### Implementación — US1

- [ ] T012 [US1] Implementar `getUserSummary(uid)` en `src/services/stats.js`: `getCountFromServer` para total de rutinas + query `orderBy("fechaModificacion", "desc").limit(1)` para última rutina modificada (`src/services/stats.js`)
- [ ] T013 [US1] Implementar `UserDashboard.jsx`: llama `getUserSummary(uid)` al montar; muestra email, rol "usuario", total de rutinas y nombre/fecha de la última modificada (`src/components/UserDashboard.jsx`)
- [ ] T014 [US1] Estado vacío en `UserDashboard.jsx`: si total de rutinas es 0, mostrar mensaje de bienvenida + botón "Crear primera rutina" que navega a `/rutinas` (`src/components/UserDashboard.jsx`)
- [ ] T015 [US1] Agregar acceso rápido a `/rutinas` en `UserDashboard.jsx` (botón o enlace "Mis Rutinas") (`src/components/UserDashboard.jsx`)
- [ ] T016 [US1] Ocultar acceso al panel admin y estadísticas globales cuando `role !== "admin"` (validado en `Home.jsx` por Custom Claim) (`src/pages/Home.jsx`)

**Checkpoint**: Escenarios 1, 2 y 5 del quickstart.md; admin no ve contenido de usuario regular

---

## Phase 4: User Story 2 — Dashboard del admin (P2)

**Goal**: Admin ve email, rol, estadísticas globales y acceso al panel; sin resumen personal de rutinas.

**Independent Test**: Login con admin → Home muestra totales globales correctos (desde `stats/global`) y acceso al panel; sin resumen de rutinas propias.

### Implementación — US2

- [ ] T017 [US2] Implementar `getGlobalStats()` en `src/services/stats.js`: `getDoc(doc(db, "stats", "global"))` retorna `{ totalUsuarios, totalRutinas }` (`src/services/stats.js`)
- [ ] T018 [US2] Implementar `AdminDashboard.jsx`: llama `getGlobalStats()` al montar; muestra email, rol "admin", total de usuarios registrados y total de rutinas en la plataforma (`src/components/AdminDashboard.jsx`)
- [ ] T019 [US2] Agregar acceso visible al panel de administración en `AdminDashboard.jsx`: botón o enlace que navega a `/admin` (`src/components/AdminDashboard.jsx`)
- [ ] T020 [US2] Verificar que `AdminDashboard.jsx` NO renderiza resumen personal de rutinas (el admin no tiene rutinas propias) (`src/components/AdminDashboard.jsx`)

**Checkpoint**: Escenarios 3, 4 y 5 del quickstart.md; estadísticas coinciden con datos en Emulator Firestore

---

## Phase 5: Polish & Cross-Cutting

- [ ] T021 [P] Agregar estado de carga en `UserDashboard.jsx` mientras se obtiene el resumen (`src/components/UserDashboard.jsx`)
- [ ] T022 [P] Agregar estado de carga en `AdminDashboard.jsx` mientras se obtienen las estadísticas (`src/components/AdminDashboard.jsx`)
- [ ] T023 Manejar error de carga en `UserDashboard.jsx`: si `getUserSummary` falla, mostrar email/rol (disponibles del token) + indicador de error para el resumen, sin romper la pantalla — escenario 6 del quickstart.md (`src/components/UserDashboard.jsx`)
- [ ] T024 [P] Manejar error de carga en `AdminDashboard.jsx`: si `getGlobalStats` falla, mostrar email/rol + indicador de error (`src/components/AdminDashboard.jsx`)
- [ ] T025 Verificar `firestore.rules` consolidado: todas las reglas de specs 003–007 sin regresiones (`/firestore.rules`)
- [ ] T026 Ejecutar escenarios 1–6 del `quickstart.md` en emuladores con Cloud Functions activas

---

## Dependencies & Execution Order

- **Phase 1** → requiere specs 003, 004 y 005 completas
- **Phase 2** → depende de Phase 1; BLOQUEA US1 y US2
- **Phase 3 (US1)** → depende de Phase 2
- **Phase 4 (US2)** → depende de Phase 2; independiente de US1
- **Phase 5** → depende de Phases 3 y 4

---

## Parallel Opportunities

- T002 y T003 en Phase 1 pueden ejecutarse en paralelo
- T009 y T010 en Phase 2 pueden ejecutarse en paralelo
- Phase 3 (US1) y Phase 4 (US2) pueden ejecutarse en paralelo una vez Phase 2 esté completa
- T021, T022 y T024 en Phase 5 pueden ejecutarse en paralelo

---

## Notes

- Total: 26 tareas
- Las Cloud Functions de contadores (T008–T010) deben estar en el mismo `functions/index.js` que la Cloud Function de cascada de spec 005
- `getCountFromServer` requiere Firebase SDK v9.14+; verificar versión en `package.json`
