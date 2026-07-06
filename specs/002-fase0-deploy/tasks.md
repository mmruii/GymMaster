# Tasks: Fase 0 — Validación de deploy mínimo

**Input**: `specs/002-fase0-deploy/` — plan.md, spec.md, data-model.md, contracts/env-contract.md
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup (Infraestructura del proyecto)

**Purpose**: Inicializar el proyecto React con Vite y todas las dependencias necesarias.

- [ ] T001 Inicializar proyecto React con Vite: `npm create vite@latest . -- --template react` en la raíz del repositorio
- [ ] T002 Instalar dependencias Firebase SDK: `npm install firebase` en la raíz
- [ ] T003 [P] Crear `.gitignore` incluyendo `.env`, `node_modules/`, `dist/`
- [ ] T004 [P] Crear `.env.example` con las 6 variables `VITE_FIREBASE_*` sin valores reales — **Constitution II** (`/.env.example`)
- [ ] T005 [P] Crear `.env` local con los valores reales del proyecto Firebase (NO versionar) — **Constitution II**
- [ ] T006 Crear `firebase.json` con `hosting.public: "dist"` y rewrite SPA `"source": "**" → "/index.html"` (`/firebase.json`)

**Checkpoint**: `npm run dev` arranca sin errores; `.env` no aparece en `git status`

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Firebase SDK inicializado y reglas Firestore baseline antes de cualquier lógica.

- [ ] T007 Crear `src/firebase.js` que inicialice Firebase SDK con las variables `VITE_FIREBASE_*` y exporte `app`, `db` (`src/firebase.js`) — **Constitution I + II**
- [ ] T008 Crear `firestore.rules` con regla baseline: `allow read: if true` solo en `/test/{document}`; deny-all para todo lo demás (`/firestore.rules`) — **Constitution IV**
- [ ] T009 Crear documento de prueba `test/connection` con `{ status: "ok" }` en Firestore Console (manual, no código)
- [ ] T010 [P] Verificar en `firebase.json` que `firestore.rules` está referenciado para deploy (`/firebase.json`)

**Checkpoint**: `firebase emulators:start --only firestore` levanta; lectura a `test/connection` retorna `{ status: "ok" }`

---

## Phase 3: User Story 1 — Deploy mínimo validado (P0) 🎯

**Goal**: Página desplegada públicamente que muestra "Conexión OK" tras leer Firestore.

**Independent Test**: Abrir la URL pública del hosting → ver "Gimnasio Web — Deploy OK" y "Conexión OK" sin errores en consola.

### Firestore Rules — US1

- [ ] T011 [US1] Validar que la regla de lectura pública de `/test/{document}` en `firestore.rules` deniega escritura: `allow write: if false` (`/firestore.rules`)

### Implementación — US1

- [ ] T012 [US1] Crear `src/App.jsx` con componente que: (1) llama `getDoc(doc(db, "test", "connection"))` al montar, (2) muestra "Conexión OK" si responde, (3) muestra el mensaje de error si falla, (4) nunca expone credenciales (`src/App.jsx`)
- [ ] T013 [US1] Agregar título visible "Gimnasio Web — Deploy OK" al componente `App.jsx` (`src/App.jsx`)
- [ ] T014 [US1] Manejar el caso de variables de entorno faltantes: si `VITE_FIREBASE_PROJECT_ID` está vacía, mostrar mensaje de configuración faltante explícito en lugar de error de runtime (`src/firebase.js`)
- [ ] T015 [US1] Ejecutar `npm run build` y verificar que genera `dist/` sin errores ni warnings bloqueantes
- [ ] T016 [US1] Ejecutar `firebase deploy --only hosting` y verificar que la URL pública carga la página

**Checkpoint**: URL pública accesible; consola del navegador sin errores; "Conexión OK" visible con credenciales válidas

---

## Phase 4: Polish & Cross-Cutting

- [ ] T017 Actualizar `README.md` con instrucciones de instalación, configuración de variables de entorno y comando de deploy (`/README.md`)
- [ ] T018 [P] Verificar que `dist/` está en `.gitignore` y no aparece en git
- [ ] T019 Ejecutar escenarios de `quickstart.md` manualmente para validar todos los criterios de SC-001 a SC-004

---

## Dependencies & Execution Order

- **Phase 1** → no dependencias
- **Phase 2** → depende de Phase 1 completa
- **Phase 3** → depende de Phase 2 completa
- **Phase 4** → depende de Phase 3 completa

---

## Implementation Strategy

### MVP (única story)
1. Phase 1 → 2 → 3 → 4 en secuencia
2. Validar con quickstart.md antes de marcar Fase 0 como completa
3. **No iniciar Fase 1 (spec 003+) hasta que esta fase esté desplegada y validada** — **Constitution V**

---

## Notes

- Total: 19 tareas
- No hay stories separadas: Fase 0 es una sola historia de validación de infraestructura
- `[P]` = puede ejecutarse en paralelo con otras tareas del mismo phase
- Commit sugerido por phase completado
