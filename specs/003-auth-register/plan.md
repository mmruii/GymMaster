# Implementation Plan: Registro de usuarios

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Pantalla pública de registro con email y contraseña. El cliente crea la cuenta
en Firebase Authentication y escribe el documento `usuarios/{uid}` en Firestore
en secuencia. El rol "usuario" es forzado por las reglas de Firestore y nunca
enviado desde el formulario. Mínimo de contraseña: 6 caracteres.

## Technical Context

**Language/Version**: JavaScript / React 18
**Primary Dependencies**: firebase (Auth + Firestore SDK v10+), react-router-dom v6
**Storage**: Firestore — colección `usuarios/{uid}` (campos: email, rol, fechaAlta)
**Testing**: Manual — formulario con datos válidos e inválidos; verificar doc en Firestore Console
**Target Platform**: Web — Firebase Hosting
**Project Type**: Web application (SPA)
**Performance Goals**: Registro completo (Auth + Firestore write) < 3 s en red normal
**Constraints**: Rol nunca enviado desde cliente; Firestore rules fuerzan `rol: "usuario"`; contraseña mín. 6 chars
**Scale/Scope**: Formulario único; flujo secuencial Auth → Firestore write

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Config en `.env`; `.env.example` actualizado.
- [x] **III. Auth Firebase**: `createUserWithEmailAndPassword` de Firebase Auth. Sin JWT propio.
- [x] **IV. Mínimo Privilegio**: Reglas Firestore: `create` en `usuarios/{uid}` solo si `rol == "usuario"` y `uid == request.auth.uid`. Deny-by-default.
- [x] **V. Fases ordenadas**: Requiere Fase 0 validada y desplegada.
- [x] **VI. Ownership por UID**: `usuarios/{uid}` — path incluye uid. Documento del propio usuario.

## Project Structure

### Documentation (this feature)

```text
specs/003-auth-register/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── firestore-rules.md
    └── registration-form.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Register.jsx         ← formulario de registro
├── services/
│   └── auth.js              ← createUserWithEmailAndPassword + Firestore write
├── hooks/
│   └── useAuth.js           ← contexto de sesión (Firebase onAuthStateChanged)
├── firebase.js              ← SDK ya inicializado desde Fase 0
└── App.jsx                  ← rutas: /register → Register.jsx

firestore.rules              ← regla de create en usuarios/{uid}
```

**Structure Decision**: Página `Register.jsx` independiente. Lógica de Auth y Firestore en `services/auth.js` para separar responsabilidades. Hook `useAuth.js` para el estado de sesión (reutilizado en login, rutinas, etc.).

## Complexity Tracking

Sin violaciones de constitución.
