# Tasks: Login y gestión de sesión

**Input**: `specs/004-auth-login/` — plan.md, spec.md, data-model.md, contracts/route-guard.md
**Branch**: `001-gimnasio-web`

## Format: `[ID] [P?] [Story?] Description`

---

## Phase 1: Setup

**Purpose**: Persistencia de sesión y componente ProtectedRoute base.

- [ ] T001 Configurar persistencia LOCAL en `src/firebase.js`: llamar `setPersistence(auth, browserLocalPersistence)` al inicializar (`src/firebase.js`) — **Constitution III**
- [ ] T002 Crear `src/components/ProtectedRoute.jsx` con lógica de guard: sin sesión → guarda `location.state.from` → redirect `/login`; rol insuficiente → redirect `/home`; válido → `<Outlet />` (`src/components/ProtectedRoute.jsx`)
- [ ] T003 Actualizar rutas en `src/App.jsx`: envolver `/home`, `/rutinas`, `/admin` con `<ProtectedRoute>`; envolver `/admin` con `<ProtectedRoute allowedRoles={["admin"]}>` (`src/App.jsx`)

**Checkpoint**: Sin sesión activa, navegar a `/home` redirige a `/login`

---

## Phase 2: Foundational (Prerequisitos bloqueantes)

**Purpose**: Servicio de login/logout y verificación/reparación del documento Firestore.

- [ ] T004 Extender `src/services/auth.js` con `loginUser(email, password)`: llama `signInWithEmailAndPassword`; después llama `ensureUserDocument(user)` antes de resolver (`src/services/auth.js`)
- [ ] T005 Crear función `ensureUserDocument(user)` en `src/services/auth.js`: `getDoc` → si no existe, `setDoc` con `{ email, rol: "usuario", fechaAlta: serverTimestamp() }`; si falla la creación, lanza error descriptivo (`src/services/auth.js`) — **Constitution IV**
- [ ] T006 [P] Extender `src/services/auth.js` con `logoutUser()`: llama `signOut` de Firebase Auth (`src/services/auth.js`)
- [ ] T007 [P] Extender `src/hooks/useAuth.js` para leer Custom Claim `role` del token: llamar `user.getIdTokenResult()` en `onAuthStateChanged`; exponer `{ user, role, loading }` (`src/hooks/useAuth.js`) — **Constitution III**

**Checkpoint**: Login exitoso en emulador; `ensureUserDocument` crea doc si falta; Custom Claim `role` disponible en el contexto

---

## Phase 3: User Stories 1, 4 y 5 — Login, logout y protección de rutas (P1) 🎯 MVP

**Goal**: Usuario puede iniciar sesión, cerrar sesión y las rutas protegidas bloquean el acceso sin sesión.

**Independent Test**: Login con credenciales válidas → redirect al destino original o `/home`; logout → todas las rutas protegidas redirigen a `/login`.

### Implementación — US1, US4, US5

- [ ] T008 [US1] Crear `src/pages/Login.jsx` con campos email y contraseña, botón submit y enlace "Olvidé mi contraseña" (`src/pages/Login.jsx`)
- [ ] T009 [US1] Conectar submit de `Login.jsx` a `loginUser`; tras éxito leer `location.state?.from?.pathname` y redirigir a ese destino o a `/home` si no existe (`src/pages/Login.jsx`)
- [ ] T010 [US1] Agregar guard en `Login.jsx`: si `user` en contexto → redirect a `/home` (`src/pages/Login.jsx`)
- [ ] T011 [US4] Agregar botón "Cerrar sesión" en un componente de navegación `src/components/Navbar.jsx` visible en todas las rutas autenticadas; conectar a `logoutUser()` → redirect `/login` (`src/components/Navbar.jsx`)
- [ ] T012 [US5] Verificar que `ProtectedRoute` redirige correctamente a `/login` para `/home`, `/rutinas` y `/admin` sin sesión activa (manual con quickstart.md escenario 5)

**Checkpoint**: Escenarios 1, 7 y 5 del quickstart.md funcionan; sesión persiste al cerrar y reabrir el navegador

---

## Phase 4: User Story 2 — Errores de login (P1)

**Goal**: Mensajes de error correctos sin revelar información de seguridad.

**Independent Test**: Credenciales incorrectas → mensaje genérico; email inválido → error inline.

### Implementación — US2

- [ ] T013 [US2] Agregar validación inline de formato de email en `Login.jsx` antes de enviar (`src/pages/Login.jsx`)
- [ ] T014 [US2] Manejar error de credenciales incorrectas (`auth/wrong-password`, `auth/user-not-found`, `auth/invalid-credential`): mostrar mensaje genérico sin revelar si el email existe (`src/pages/Login.jsx`)
- [ ] T015 [US2] Manejar error de red/servicio con mensaje genérico; mantener formulario disponible para reintentar (`src/pages/Login.jsx`)

**Checkpoint**: Escenario 2 del quickstart.md: ningún mensaje revela si el email existe o no

---

## Phase 5: User Story 3 — Recuperación de contraseña (P2)

**Goal**: Usuario puede solicitar reset de contraseña sin revelar si el email existe.

**Independent Test**: Ingresar email → confirmación de envío visible independientemente de si el email está registrado.

### Implementación — US3

- [ ] T016 [US3] Extender `src/services/auth.js` con `resetPassword(email)`: llama `sendPasswordResetEmail` (`src/services/auth.js`)
- [ ] T017 [US3] Agregar flujo de recuperación en `Login.jsx` (modal o sección expandible): campo de email + botón enviar + mensaje de confirmación; validar formato de email antes de enviar (`src/pages/Login.jsx`)
- [ ] T018 [US3] El mensaje de confirmación NO revela si el email está registrado: mostrar siempre "Si el email existe, recibirás instrucciones" (`src/pages/Login.jsx`)

**Checkpoint**: Escenario 8 del quickstart.md: confirmación visible con email válido e inválido

---

## Phase 6: Polish & Cross-Cutting

- [ ] T019 [P] Deshabilitar botón submit durante operaciones en curso en `Login.jsx` (`src/pages/Login.jsx`)
- [ ] T020 [P] Verificar que `firestore.rules` cubre la regla de `ensure` (create en `usuarios/{uid}` con `rol: "usuario"`) sin regresiones (`/firestore.rules`)
- [ ] T021 Ejecutar escenarios 1–8 del `quickstart.md` completos en emuladores

---

## Dependencies & Execution Order

- **Phase 1** → requiere Fase 0 + spec 003 completas
- **Phase 2** → depende de Phase 1
- **Phase 3 (US1/4/5)** → depende de Phase 2
- **Phase 4 (US2)** → depende de Phase 3
- **Phase 5 (US3)** → independiente de US2; depende de Phase 2
- **Phase 6** → depende de Phases 3–5

---

## Parallel Opportunities

- T006 y T007 en Phase 2 pueden ejecutarse en paralelo
- Phase 4 (US2) y Phase 5 (US3) pueden ejecutarse en paralelo una vez Phase 3 esté completa

---

## Notes

- Total: 21 tareas
- US1, US4 y US5 se agrupan (mismo flujo base de sesión y rutas)
- La persistencia LOCAL (T001) es crítica y debe verificarse explícitamente en el quickstart
