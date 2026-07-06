# Tasks: Registro de usuarios

**Input**: `specs/003-auth-register/` — plan.md, spec.md, data-model.md, contracts/
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Estructura de carpetas y dependencias de routing (reutilizada en todas las specs de Fase 1).

- [ ] T001 Instalar react-router-dom v6: `npm install react-router-dom` en la raíz
- [ ] T002 Crear estructura de carpetas en `src/`: `pages/`, `components/`, `services/`, `hooks/` (`src/`)
- [ ] T003 Configurar rutas base en `src/App.jsx`: `<BrowserRouter>` con rutas `/register`, `/login`, `/home` vacías (`src/App.jsx`)

**Checkpoint**: `npm run dev` arranca; navegación a `/register` no da 404

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Reglas Firestore para `usuarios/{uid}`, hook de sesión y servicio de Auth base.

- [ ] T004 Actualizar `firestore.rules`: agregar `match /usuarios/{userId}` con `allow create` (rol forzado a "usuario", campos limitados) y `allow read` (propio uid o admin) — **Constitution IV** (`/firestore.rules`)
- [ ] T005 Crear `src/hooks/useAuth.js` con `onAuthStateChanged` de Firebase Auth; exportar `{ user, loading }` via Context (`src/hooks/useAuth.js`) — **Constitution III**
- [ ] T006 Envolver `<App>` en el Provider de `useAuth` en `src/main.jsx` (`src/main.jsx`)
- [ ] T007 [P] Crear `src/services/auth.js` con función `registerUser(email, password)` que llama `createUserWithEmailAndPassword` y retorna el user (`src/services/auth.js`)

**Checkpoint**: Emuladores levantados; regla Firestore deniega `create` con `rol: "admin"` desde la consola

---

## Phase 3: User Story 1 — Registro exitoso (P1) 🎯 MVP

**Goal**: Visitante puede registrarse → cuenta Auth + doc Firestore creados → login automático → redirect a Home.

**Independent Test**: Completar formulario con email válido + contraseña de 6 chars → verificar doc `usuarios/{uid}` en Emulator Firestore con `rol: "usuario"`.

### Firestore Rules — US1

- [ ] T008 [US1] Verificar en Emulator que la regla `allow create` rechaza documentos con `rol != "usuario"` y con campos extra — **Constitution IV**

### Implementación — US1

- [ ] T009 [US1] Extender `src/services/auth.js` con función `createUserDocument(user)` que hace `setDoc(doc(db, "usuarios", uid), { email, rol: "usuario", fechaAlta: serverTimestamp() })` (`src/services/auth.js`)
- [ ] T010 [US1] Extender `src/services/auth.js` con lógica de reintento automático (hasta 2 intentos) para `createUserDocument`; si falla, retornar error descriptivo (`src/services/auth.js`)
- [ ] T011 [US1] Crear `src/pages/Register.jsx` con formulario: campos email, contraseña, confirmar contraseña; botón de submit deshabilitado durante envío (`src/pages/Register.jsx`)
- [ ] T012 [US1] Conectar submit de `Register.jsx` a `registerUser` + `createUserDocument` en secuencia; tras éxito redirigir a `/home` (`src/pages/Register.jsx`)
- [ ] T013 [US1] Agregar guard en `Register.jsx`: si `user` en contexto → redirect a `/home` (`src/pages/Register.jsx`)

**Checkpoint**: Registro exitoso con datos válidos → doc creado en Emulator → redirect a `/home`

---

## Phase 4: User Story 2 — Validaciones y errores de registro (P1)

**Goal**: Mensajes de error específicos visibles inline antes de enviar el formulario.

**Independent Test**: Probar cada caso inválido por separado (email inválido, contraseña < 6 chars, confirmación diferente, email duplicado) → error visible sin llamada a Firebase.

### Implementación — US2

- [ ] T014 [US2] Agregar validación inline en `Register.jsx`: formato de email válido antes de enviar (`src/pages/Register.jsx`)
- [ ] T015 [US2] Agregar validación inline: contraseña con mínimo 6 caracteres antes de enviar (`src/pages/Register.jsx`)
- [ ] T016 [US2] Agregar validación inline: contraseña y confirmación coinciden antes de enviar (`src/pages/Register.jsx`)
- [ ] T017 [US2] Manejar error de email ya registrado (código Firebase `auth/email-already-in-use`): mostrar mensaje genérico sin revelar existencia de la cuenta (`src/pages/Register.jsx`)
- [ ] T018 [US2] Manejar error de red/servicio con mensaje genérico; mantener formulario disponible para reintentar (`src/pages/Register.jsx`)
- [ ] T019 [US2] Manejar fallo de escritura Firestore post-Auth: mostrar mensaje descriptivo indicando reintentar login (`src/pages/Register.jsx`)

**Checkpoint**: Cada caso de error del quickstart.md muestra el mensaje correcto; ningún caso realiza llamada a Firebase con datos inválidos

---

## Phase 5: Polish & Cross-Cutting

- [ ] T020 [P] Deshabilitar botón de submit mientras la operación está en curso (estado `loading`) (`src/pages/Register.jsx`)
- [ ] T021 [P] Validar que `firestore.rules` está actualizado con reglas de esta spec y commiteado (`/firestore.rules`)
- [ ] T022 Ejecutar escenarios 1–6 del `quickstart.md` en emuladores

---

## Dependencies & Execution Order

- **Phase 1** → no dependencias (requiere Fase 0 completada)
- **Phase 2** → depende de Phase 1
- **Phase 3 (US1)** → depende de Phase 2
- **Phase 4 (US2)** → depende de Phase 3 (comparte `Register.jsx`)
- **Phase 5** → depende de Phase 4

---

## Implementation Strategy

### MVP (US1)
1. Phases 1–3 → registro funcional sin validaciones completas
2. Agregar US2 → validaciones y mensajes de error
3. Validar con quickstart.md completo

---

## Notes

- Total: 22 tareas
- US1 y US2 comparten `Register.jsx`; implementar US1 primero para tener el flujo base
- No hay tests automatizados (no solicitados en la spec)
