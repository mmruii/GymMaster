# Tasks: ABM de Ejercicios

**Input**: `specs/006-ejercicios/` — plan.md, spec.md, data-model.md, contracts/firestore-rules.md
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Estructura de archivos y ruta de detalle de rutina.

- [ ] T001 Crear `src/pages/RutinaDetalle.jsx` como componente vacío; agregar ruta `/rutinas/:rutinaId` en `src/App.jsx` dentro de `ProtectedRoute` (`src/pages/RutinaDetalle.jsx`, `src/App.jsx`)
- [ ] T002 Crear `src/services/ejercicios.js` con funciones stub: `getEjercicios`, `createEjercicio`, `updateEjercicio`, `deleteEjercicio` (`src/services/ejercicios.js`)
- [ ] T003 Actualizar `src/components/RutinaCard.jsx` para que el nombre sea un enlace navegable a `/rutinas/:rutinaId` (`src/components/RutinaCard.jsx`)

**Checkpoint**: `npm run dev`; clic en una rutina navega a `/rutinas/:rutinaId` sin errores

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Reglas Firestore para ejercicios con todas las validaciones y servicio base.

- [ ] T004 Actualizar `firestore.rules`: agregar `match /usuarios/{userId}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` con reglas de `create`/`update` (nombre no vacío, peso number ≥ 0, repeticiones int > 0), `read` (propio o admin), `delete` (solo propietario) — **Constitution IV** (`/firestore.rules`)
- [ ] T005 Verificar en Emulator que las reglas rechazan: (a) peso negativo, (b) repeticiones ≤ 0, (c) nombre vacío, (d) admin intentando `create`/`update`/`delete` en ejercicio ajeno
- [ ] T006 Implementar `getEjercicios(uid, rutinaId)` en `src/services/ejercicios.js`: `getDocs(collection(...))` retorna array ordenado por `orden` asc + `fechaCreacion` asc (ordenado en cliente) (`src/services/ejercicios.js`)
- [ ] T007 Implementar `createEjercicio(uid, rutinaId, data)` en `src/services/ejercicios.js`: `writeBatch` — `addDoc` en `ejercicios` con `fechaCreacion: serverTimestamp()` + `updateDoc` de `fechaModificacion` en la rutina padre (`src/services/ejercicios.js`)
- [ ] T008 [P] Implementar `updateEjercicio(uid, rutinaId, ejercicioId, data)` en `src/services/ejercicios.js`: `writeBatch` — `updateDoc` en `ejercicio` + `updateDoc` de `fechaModificacion` en rutina padre (`src/services/ejercicios.js`)
- [ ] T009 [P] Implementar `deleteEjercicio(uid, rutinaId, ejercicioId)` en `src/services/ejercicios.js`: `writeBatch` — `deleteDoc` en `ejercicio` + `updateDoc` de `fechaModificacion` en rutina padre (`src/services/ejercicios.js`)
- [ ] T010 Implementar función de ordenamiento en cliente `sortEjercicios(ejercicios)` en `src/services/ejercicios.js`: primero por `orden` asc (no nulos), luego por `fechaCreacion` asc (con `orden` nulo) (`src/services/ejercicios.js`)

**Checkpoint**: `createEjercicio` con datos válidos crea el doc y actualiza `fechaModificacion`; datos inválidos son rechazados por Firestore rules

---

## Phase 3: User Story 1 — Agregar ejercicio (P1) 🎯 MVP

**Goal**: Usuario puede agregar ejercicios a sus rutinas con validaciones completas.

**Independent Test**: Agregar ejercicio con todos los campos → aparece en la lista; `fechaModificacion` de la rutina actualizada; campos inválidos rechazados antes de enviar.

### Implementación — US1

- [ ] T011 [US1] Crear `src/components/EjercicioForm.jsx`: campos nombre (req), peso (req, float ≥ 0), repeticiones (req, int > 0), series (opcional, int > 0), orden (opcional, int positivo) (`src/components/EjercicioForm.jsx`)
- [ ] T012 [US1] Agregar validaciones inline en `EjercicioForm.jsx`: nombre no vacío, peso ≥ 0, repeticiones > 0 antes de enviar (`src/components/EjercicioForm.jsx`)
- [ ] T013 [US1] Implementar `RutinaDetalle.jsx`: carga la rutina y su lista de ejercicios al montar; muestra botón "Agregar ejercicio" que abre `EjercicioForm` en modo creación (`src/pages/RutinaDetalle.jsx`)
- [ ] T014 [US1] Conectar submit de `EjercicioForm` (modo crear) a `createEjercicio`; actualizar el listado local tras éxito (`src/pages/RutinaDetalle.jsx`)

**Checkpoint**: Escenarios 1 y 2 del quickstart.md; escenario 3 (validaciones) rechaza todos los casos inválidos

---

## Phase 4: User Story 2 — Editar ejercicio (P2)

**Goal**: Usuario puede editar cualquier campo de un ejercicio existente.

**Independent Test**: Editar peso de 80.5 a 85 → nuevo valor en Firestore; `fechaModificacion` de rutina actualizada.

### Implementación — US2

- [ ] T015 [US2] Crear `src/components/EjercicioCard.jsx`: muestra nombre, peso, repeticiones, series y orden; botones "Editar" y "Eliminar" (solo para propietario) (`src/components/EjercicioCard.jsx`)
- [ ] T016 [US2] Reutilizar `EjercicioForm.jsx` en modo edición: recibe datos iniciales del ejercicio; al guardar llama `updateEjercicio` (`src/components/EjercicioForm.jsx`)
- [ ] T017 [US2] Conectar botón "Editar" en `EjercicioCard.jsx` para abrir `EjercicioForm` en modo edición (`src/components/EjercicioCard.jsx`)

**Checkpoint**: Escenario 4 del quickstart.md; `fechaModificacion` de la rutina cambia tras editar

---

## Phase 5: User Story 3 — Eliminar ejercicio (P2)

**Goal**: Usuario puede eliminar ejercicios individuales sin borrar la rutina.

**Independent Test**: Rutina con 3 ejercicios → eliminar 1 → quedan 2; rutina intacta; `fechaModificacion` actualizada.

### Implementación — US3

- [ ] T018 [US3] Reutilizar `ConfirmDialog.jsx` de spec 005 en `EjercicioCard.jsx`: confirmar antes de eliminar (`src/components/EjercicioCard.jsx`)
- [ ] T019 [US3] Conectar confirmación a `deleteEjercicio`; actualizar el listado local tras éxito (`src/pages/RutinaDetalle.jsx`)

**Checkpoint**: Escenario 5 del quickstart.md; la rutina y los demás ejercicios permanecen intactos

---

## Phase 6: Admin — Lectura de ejercicios ajenos (P3)

**Goal**: Admin puede ver los ejercicios de cualquier rutina ajena en modo solo lectura.

**Independent Test**: Login admin → entrar al detalle de rutina ajena → ejercicios visibles; sin botones agregar/editar/eliminar.

### Implementación

- [ ] T020 [P] [US3] En `RutinaDetalle.jsx`: si el `uid` de la rutina ≠ `user.uid` del autenticado Y el rol es admin → ocultar botón "Agregar ejercicio" (`src/pages/RutinaDetalle.jsx`)
- [ ] T021 [P] [US3] En `EjercicioCard.jsx`: si el `uid` de la rutina ≠ `user.uid` del autenticado Y el rol es admin → ocultar botones "Editar" y "Eliminar" (`src/components/EjercicioCard.jsx`)

**Checkpoint**: Escenario 7 del quickstart.md; admin solo ve lectura en ejercicios ajenos

---

## Phase 7: Polish & Cross-Cutting

- [ ] T022 [P] Agregar estado de carga en `RutinaDetalle.jsx` mientras carga ejercicios (`src/pages/RutinaDetalle.jsx`)
- [ ] T023 [P] Manejar error de red en operaciones de ejercicio: mostrar mensaje de error con opción de reintentar (`src/pages/RutinaDetalle.jsx`)
- [ ] T024 Verificar `firestore.rules` consolidado: reglas de ejercicios consistentes con specs 003–005 (`/firestore.rules`)
- [ ] T025 Ejecutar escenarios 1–7 del `quickstart.md` completos incluyendo el ordenamiento (escenario 6)

---

## Dependencies & Execution Order

- **Phase 1** → requiere spec 005 completa
- **Phase 2** → depende de Phase 1; BLOQUEA todas las US
- **Phase 3 (US1)** → depende de Phase 2
- **Phase 4 (US2)** → depende de Phase 3 (comparte `EjercicioForm.jsx`)
- **Phase 5 (US3)** → depende de Phase 3; independiente de US2
- **Phase 6 (admin)** → depende de Phase 2; puede ejecutarse en paralelo con US2/US3
- **Phase 7** → depende de Phases 3–6

---

## Parallel Opportunities

- T008 y T009 en Phase 2 pueden ejecutarse en paralelo
- Phase 4 (US2) y Phase 5 (US3) pueden ejecutarse en paralelo una vez Phase 3 esté completa
- T020 y T021 en Phase 6 pueden ejecutarse en paralelo

---

## Notes

- Total: 25 tareas
- El `writeBatch` en `createEjercicio`/`updateEjercicio`/`deleteEjercicio` garantiza atomicidad con `fechaModificacion` de la rutina padre
- `sortEjercicios` se ejecuta en cliente por limitación de Firestore con campos opcionales nulos
