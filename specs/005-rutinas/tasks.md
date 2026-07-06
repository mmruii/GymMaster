# Tasks: ABM de Rutinas

**Input**: `specs/005-rutinas/` — plan.md, spec.md, data-model.md, contracts/
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Estructura de archivos para rutinas.

- [ ] T001 Crear `src/services/rutinas.js` con funciones stub (sin implementar): `getRutinas`, `createRutina`, `updateRutina`, `deleteRutina` (`src/services/rutinas.js`)
- [ ] T002 Crear `src/pages/Rutinas.jsx` como componente vacío con ruta `/rutinas` en `src/App.jsx` (`src/pages/Rutinas.jsx`, `src/App.jsx`)
- [ ] T003 Crear Cloud Functions project: `firebase init functions` → `functions/index.js` + `functions/package.json` (`/functions/`)

**Checkpoint**: `npm run dev` arranca; `/rutinas` renderiza sin errores; `functions/` inicializado

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Reglas Firestore para rutinas y servicio base antes de cualquier US.

- [ ] T004 Actualizar `firestore.rules`: agregar `match /usuarios/{userId}/rutinas/{rutinaId}` con `allow create` (nombre no vacío, uid propio), `allow read` (propio o admin), `allow update` (solo propietario, nombre no vacío), `allow delete` (propietario o admin) — **Constitution IV** (`/firestore.rules`)
- [ ] T005 Verificar en Emulator que la regla deniega: (a) crear con nombre vacío, (b) usuario A leer rutinas de usuario B, (c) admin hacer `update` de nombre en rutina ajena
- [ ] T006 Implementar `getRutinas(uid)` en `src/services/rutinas.js`: query `usuarios/{uid}/rutinas` con `orderBy("fechaCreacion", "desc")` (`src/services/rutinas.js`)
- [ ] T007 Implementar `createRutina(uid, { nombre, descripcion })` en `src/services/rutinas.js`: `addDoc` con `fechaCreacion`, `fechaModificacion` como `serverTimestamp()`, `uid` (`src/services/rutinas.js`)
- [ ] T008 [P] Implementar `updateRutina(uid, rutinaId, data)` en `src/services/rutinas.js`: `updateDoc` con `fechaModificacion: serverTimestamp()` (`src/services/rutinas.js`)
- [ ] T009 [P] Implementar `deleteRutina(uid, rutinaId)` en `src/services/rutinas.js`: `deleteDoc` (`src/services/rutinas.js`)

**Checkpoint**: Llamadas a `getRutinas`, `createRutina`, `updateRutina`, `deleteRutina` funcionan en emulador desde la consola del navegador

---

## Phase 3: User Stories 1 y 2 — Crear y listar rutinas (P1) 🎯 MVP

**Goal**: Usuario puede crear rutinas y ver su propio listado ordenado por `fechaCreacion` desc.

**Independent Test**: Crear 2 rutinas con usuario A → listar → solo aparecen las 2 de A en orden correcto; usuario B no las ve.

### Implementación — US1, US2

- [ ] T010 [US1] Crear `src/components/RutinaForm.jsx`: formulario con campos nombre (requerido) y descripción (opcional); botón submit (`src/components/RutinaForm.jsx`)
- [ ] T011 [US1] Conectar `RutinaForm` a `createRutina` en `Rutinas.jsx`; mostrar error si nombre vacío antes de enviar (`src/pages/Rutinas.jsx`)
- [ ] T012 [US2] Implementar listado en `Rutinas.jsx`: llamar `getRutinas(uid)` al montar; renderizar cada rutina con nombre, descripción y fechas (`src/pages/Rutinas.jsx`)
- [ ] T013 [US2] Crear `src/components/RutinaCard.jsx`: muestra nombre, descripción, `fechaCreacion`; con botones editar y eliminar (`src/components/RutinaCard.jsx`)
- [ ] T014 [US2] Mostrar estado vacío en `Rutinas.jsx` cuando el listado está vacío: mensaje + botón "Crear primera rutina" (`src/pages/Rutinas.jsx`)

**Checkpoint**: Escenarios 1, 2 y 3 del quickstart.md; listado solo muestra rutinas propias

---

## Phase 4: User Story 3 — Editar rutina (P2)

**Goal**: Usuario puede editar nombre y descripción de sus rutinas.

**Independent Test**: Editar nombre de rutina → cambio persiste en Firestore → `fechaModificacion` actualizada.

### Implementación — US3

- [ ] T015 [US3] Reutilizar `RutinaForm.jsx` en modo edición: recibe datos iniciales; al guardar llama `updateRutina` (`src/components/RutinaForm.jsx`)
- [ ] T016 [US3] Conectar botón "Editar" en `RutinaCard.jsx` para abrir `RutinaForm` en modo edición (`src/components/RutinaCard.jsx`)
- [ ] T017 [US3] Validar que nombre vacío o solo espacios es rechazado en `updateRutina` (frontend + Firestore rules) (`src/services/rutinas.js`, `src/components/RutinaForm.jsx`)

**Checkpoint**: Escenario 3 del quickstart.md; `fechaModificacion` cambia tras editar

---

## Phase 5: User Story 4 — Eliminar rutina (P2)

**Goal**: Usuario puede eliminar rutinas con confirmación; ejercicios se eliminan en cascada via Cloud Function.

**Independent Test**: Crear rutina con 2 ejercicios → eliminar rutina → rutina y ejercicios desaparecen de Firestore (Cloud Function ejecutada).

### Cloud Function — US4

- [ ] T018 [US4] Implementar Cloud Function `deleteEjerciciosOnRutinaDelete` en `functions/index.js`: trigger `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")`; lee subcolección `ejercicios` y los elimina en batches de 500 (`functions/index.js`)
- [ ] T019 [US4] Deploy de la Cloud Function al emulador: `firebase emulators:start --only firestore,functions`; verificar que el trigger se dispara

### Implementación — US4

- [ ] T020 [US4] Crear `src/components/ConfirmDialog.jsx`: modal reutilizable con mensaje, botón confirmar y cancelar (`src/components/ConfirmDialog.jsx`)
- [ ] T021 [US4] Conectar botón "Eliminar" en `RutinaCard.jsx` a `ConfirmDialog`; al confirmar llamar `deleteRutina` (`src/components/RutinaCard.jsx`)

**Checkpoint**: Escenario 4 del quickstart.md; subcolección `ejercicios` eliminada por Cloud Function

---

## Phase 6: User Story 5 — Admin visualiza rutinas (P3)

**Goal**: Admin ve selector de usuarios directo; puede leer y eliminar rutinas ajenas pero no editarlas.

**Independent Test**: Login con admin → `/rutinas` muestra selector; seleccionar usuario → rutinas visibles en modo lectura; sin botón editar; botón eliminar funcional.

### Implementación — US5

- [ ] T022 [US5] Agregar lógica en `Rutinas.jsx`: si `role === "admin"` mostrar selector de usuarios (lista de todos los uid/emails) en lugar del listado propio (`src/pages/Rutinas.jsx`)
- [ ] T023 [US5] Crear `src/services/admin.js` con `getUsers()`: query `collection(db, "usuarios")` (requiere Custom Claim admin) (`src/services/admin.js`)
- [ ] T024 [US5] En `Rutinas.jsx` para admin: al seleccionar un usuario, llamar `getRutinas(selectedUid)` (`src/pages/Rutinas.jsx`)
- [ ] T025 [US5] En `RutinaCard.jsx`: si el uid del propietario ≠ uid del usuario autenticado Y el rol es admin → ocultar botón "Editar"; mantener botón "Eliminar" (`src/components/RutinaCard.jsx`)
- [ ] T026 [US5] Manejar estado inicial del admin en `Rutinas.jsx`: si no hay usuario seleccionado, mostrar instrucción "Selecciona un usuario para ver sus rutinas" (`src/pages/Rutinas.jsx`)

**Checkpoint**: Escenarios 5, 6 y 7 del quickstart.md

---

## Phase 7: Polish & Cross-Cutting

- [ ] T027 [P] Agregar estados de carga (`loading`) en `Rutinas.jsx` mientras se obtiene el listado (`src/pages/Rutinas.jsx`)
- [ ] T028 [P] Manejar error de red en `Rutinas.jsx`: si `getRutinas` falla, mostrar mensaje de error con opción de reintentar (`src/pages/Rutinas.jsx`)
- [ ] T029 Verificar `firestore.rules` completo: todas las reglas de specs 003, 004 y 005 consistentes, sin regresiones (`/firestore.rules`)
- [ ] T030 Ejecutar escenarios 1–7 del `quickstart.md` completos en emuladores con Cloud Functions

---

## Dependencies & Execution Order

- **Phase 1** → requiere specs 003 y 004 completas
- **Phase 2** → depende de Phase 1; BLOQUEA todas las US
- **Phase 3 (US1/2)** → depende de Phase 2
- **Phase 4 (US3)** → depende de Phase 3 (comparte `RutinaForm.jsx`)
- **Phase 5 (US4)** → depende de Phase 3; independiente de US3
- **Phase 6 (US5)** → depende de Phase 2; independiente de US3/4
- **Phase 7** → depende de Phases 3–6

---

## Parallel Opportunities

- T008 y T009 en Phase 2 pueden ejecutarse en paralelo
- Phase 5 (US4) y Phase 6 (US5) pueden ejecutarse en paralelo una vez Phase 3 esté completa

---

## Notes

- Total: 30 tareas
- US1 y US2 se agrupan (misma página, flujo base)
- Cloud Function (T018–T019) es crítica para US4; requiere emulador de Functions
- US5 requiere `getUsers()` que también usará spec 008; extraído a `services/admin.js` para reutilización
