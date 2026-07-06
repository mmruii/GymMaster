# Implementation Plan: Login y gestión de sesión

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Login con email/contraseña, recuperación de contraseña, cierre de sesión y
protección de rutas. La sesión persiste localmente (modo LOCAL de Firebase SDK).
En cada login se verifica la existencia del documento `usuarios/{uid}` y se crea
si falta. La redirección post-login va al destino original o a Home si no había destino previo.

## Technical Context

**Language/Version**: JavaScript / React 18
**Primary Dependencies**: firebase (Auth + Firestore SDK v10+), react-router-dom v6
**Storage**: Firestore — `usuarios/{uid}` (verificación/creación en cada login)
**Testing**: Manual — login con credenciales válidas/inválidas; verificar persistencia al cerrar/reabrir navegador; verificar redirect al destino original
**Target Platform**: Web — Firebase Hosting
**Project Type**: Web application (SPA)
**Performance Goals**: Login + verificación Firestore + redirect < 3 s
**Constraints**: Persistencia LOCAL (Firebase SDK `browserLocalPersistence`); no reimplementar lógica de token; rutas protegidas con route guard
**Scale/Scope**: 3 rutas protegidas (Home, Rutinas, Admin); 2 rutas públicas (Login, Register)

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Config en `.env`.
- [x] **III. Auth Firebase**: `signInWithEmailAndPassword`, `sendPasswordResetEmail`, `signOut`. `browserLocalPersistence` del SDK. Sin JWT propio.
- [x] **IV. Mínimo Privilegio**: Route guard en cliente solo para UX; Firestore rules son la fuente de verdad real. `signOut` limpia token del SDK.
- [x] **V. Fases ordenadas**: Requiere spec 003 (Register) implementada.
- [x] **VI. Ownership por UID**: Verificación/creación de `usuarios/{uid}` en login.

## Project Structure

### Documentation (this feature)

```text
specs/004-auth-login/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── route-guard.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   ├── Login.jsx              ← formulario de login + enlace de recuperación
│   └── ForgotPassword.jsx     ← formulario de recuperación (opcional, puede ser modal)
├── services/
│   └── auth.js                ← signIn, signOut, resetPassword, ensureUserDoc
├── hooks/
│   └── useAuth.js             ← onAuthStateChanged; provee user + loading
├── components/
│   └── ProtectedRoute.jsx     ← HOC/wrapper que redirige a Login si no hay sesión
│                                 guarda `redirectTo` antes de redirigir
└── App.jsx                    ← rutas: /login, /forgot-password + rutas protegidas

firestore.rules                ← ya versionado; sin cambios nuevos en esta spec
```

**Structure Decision**: `ProtectedRoute.jsx` envuelve las rutas que requieren autenticación y diferencia entre "no autenticado" (→ Login) y "rol insuficiente" (→ Home). El destino original se guarda en `location.state` de react-router antes del redirect.

## Complexity Tracking

Sin violaciones de constitución.
