# Research: Login y gestión de sesión

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Persistencia de sesión: `browserLocalPersistence`

**Decision**: Usar `setPersistence(auth, browserLocalPersistence)` al inicializar el SDK de Firebase Authentication.
**Rationale**: La decisión B2 de la spec establece que la sesión persiste aunque se cierre el navegador. `browserLocalPersistence` almacena el token en `localStorage`, sobreviviendo al cierre del navegador. Es el default de Firebase en entornos web; se documenta explícitamente para dejar claro que no es `browserSessionPersistence`.
**Alternatives considered**: `browserSessionPersistence` — rechazado; la sesión expiraría al cerrar la pestaña, contrario a B2. `inMemoryPersistence` — rechazado por las mismas razones.

---

## Decisión 2 — Guardar destino original para redirect post-login

**Decision**: Guardar el destino en `location.state.from` usando react-router-dom `<Navigate state={{ from: location }} to="/login" />` en `ProtectedRoute`. En `Login.jsx`, leer `location.state?.from?.pathname` para redirigir post-login.
**Rationale**: Es el patrón estándar de react-router-dom v6 para auth redirects. No requiere almacenamiento externo (sessionStorage/localStorage) y se limpia automáticamente al navegar.
**Alternatives considered**: `sessionStorage` — rechazado; requiere limpieza manual y es más complejo. URL params — rechazado; expone el destino en la URL (riesgo de open redirect).

---

## Decisión 3 — Verificación y creación del documento Firestore en cada login

**Decision**: En `onAuthStateChanged`, cuando se detecta un usuario autenticado, hacer `getDoc(doc(db, "usuarios", uid))`. Si no existe, hacer `setDoc` con los datos del token. Este flujo bloquea la redirección hasta que la verificación termine.
**Rationale**: Garantiza que todo usuario autenticado tiene su documento Firestore antes de acceder a cualquier ruta protegida. Es la fuente de reparación del flujo de fallo de registro (spec 003 FR-009 → spec 004 FR-009).
**Alternatives considered**: Verificar solo en el primer login — rechazado; el documento puede haber fallado en cualquier sesión previa. Verificar de forma no bloqueante — rechazado; la app podría intentar leer datos del documento antes de que exista.

---

## Decisión 4 — Route guard: ProtectedRoute como componente wrapper

**Decision**: `ProtectedRoute` es un componente React que recibe `allowedRoles` opcional. Si no hay sesión → redirect a `/login` con `location.state`. Si hay sesión pero el rol no está en `allowedRoles` → redirect a `/home`. Si hay sesión y el rol es válido → renderiza `<Outlet />`.
**Rationale**: Patrón estándar de react-router-dom v6. Centraliza la lógica de protección de rutas en un solo lugar. El rol se lee del Custom Claim del token (`user.getIdTokenResult().claims.role`).
**Alternatives considered**: HOC por página — rechazado; duplicación de lógica. Middleware-style en `App.jsx` — rechazado; mezcla lógica de routing con lógica de auth.

---

## Decisión 5 — Lectura del Custom Claim para roles

**Decision**: `user.getIdTokenResult()` retorna el token decodificado con los Custom Claims. Se llama una vez al iniciar sesión (en `onAuthStateChanged`) y se guarda en el contexto de auth. No se re-llama en cada render.
**Rationale**: `getIdTokenResult()` tiene cache interno en el SDK; solo hace un fetch al servidor si el token está próximo a expirar. Llamarlo en `onAuthStateChanged` garantiza que los claims están disponibles antes de renderizar cualquier ruta.
**Alternatives considered**: Leer el campo `rol` de Firestore para determinar el rol — rechazado; viola Principio III (el token es la fuente de verdad de seguridad, no el documento de Firestore).
