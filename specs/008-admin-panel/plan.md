# Implementation Plan: Panel de Administración

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Panel exclusivo para admins que lista todos los usuarios (`usuarios/{uid}`) con
email, rol y fechaAlta. Permite cambiar el rol de cualquier otro usuario vía
Cloud Function callable (actualiza Custom Claim + campo `rol` en Firestore).
Un admin no puede cambiar su propio rol. El botón "Ver rutinas" redirige a la
sección Rutinas con el usuario pre-seleccionado en el selector.

## Technical Context

**Language/Version**: JavaScript / React 18; Cloud Functions for Firebase (Node.js 20)
**Primary Dependencies**: firebase (Firestore SDK v10+, Functions SDK), react-router-dom v6, firebase-admin (en Cloud Function)
**Storage**: Firestore — `usuarios` (colección completa, lectura solo para admin); `usuarios/{uid}` (campo `rol` actualizado por Cloud Function)
**Testing**: Manual — cambiar rol de usuario, cerrar sesión, volver a iniciar; verificar que el nuevo rol aparece en el listado del panel y en el Custom Claim del token
**Target Platform**: Web — Firebase Hosting + Cloud Functions
**Project Type**: Web application (SPA) + Cloud Function (Node.js)
**Performance Goals**: Listado carga < 5 s; cambio de rol < 3 s
**Constraints**: Cloud Function callable — caller debe tener Custom Claim `role == "admin"`; actualiza ambos (Custom Claim + campo `rol` Firestore); admin no puede cambiar su propio rol; sin eliminar usuarios en esta versión
**Scale/Scope**: N usuarios en el sistema; paginación si el volumen es elevado

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK + Cloud Functions. La Cloud Function es parte del ecosistema Firebase; no es un backend propio adicional.
- [x] **II. Cero Hardcodeo**: Firebase Admin SDK en Cloud Function usa credenciales del entorno de ejecución de Functions (no hardcodeadas).
- [x] **III. Auth Firebase**: Custom Claim `role` del token es la fuente de verdad de seguridad. La Cloud Function usa Firebase Admin SDK para actualizar Custom Claims.
- [x] **IV. Mínimo Privilegio**: Reglas Firestore: colección `usuarios` solo legible con Custom Claim `role == "admin"`. Campo `rol` solo modificable por admin (validado en rules + Cloud Function). Deny-by-default.
- [x] **V. Fases ordenadas**: Requiere todas las specs anteriores (003–007) implementadas.
- [x] **VI. Ownership por UID**: `usuarios/{uid}` — path incluye uid; admin accede con Custom Claim.

## Project Structure

### Documentation (this feature)

```text
specs/008-admin-panel/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── firestore-rules.md
    └── cloud-function-callable.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── AdminPanel.jsx           ← listado de usuarios + acciones por fila
├── components/
│   └── UserRow.jsx              ← fila: email, rol, fechaAlta, btn cambiar rol, btn ver rutinas
├── services/
│   └── admin.js                 ← getUsers (Firestore), changeUserRole (callable Cloud Function)
└── App.jsx                      ← ruta /admin → ProtectedRoute(role=admin) → AdminPanel.jsx

functions/
├── index.js                     ← CF callable: changeUserRole (verifica caller, actualiza claim + Firestore)
│                                ← CF existente: deleteEjerciciosOnRutinaDelete (spec 005)
└── package.json

firestore.rules                  ← regla de lectura de colección usuarios solo para admin
```

**Structure Decision**: La Cloud Function callable `changeUserRole` recibe `{ targetUid, newRole }`. Primero verifica que `context.auth.token.role === "admin"` y que `context.auth.uid !== targetUid`. Luego llama a `admin.auth().setCustomUserClaims(targetUid, { role: newRole })` y a `admin.firestore().doc(`usuarios/${targetUid}`).update({ rol: newRole })` en paralelo.

## Complexity Tracking

| Violación | Por qué es necesario | Alternativa rechazada |
|-----------|---------------------|-----------------------|
| Cloud Function callable | Firebase Custom Claims solo pueden modificarse con Firebase Admin SDK (requiere privilegios de servidor); el cliente no puede hacerlo directamente | Trigger en Firestore: actualiza Custom Claim en background, sin confirmación inmediata al cliente; riesgo de inconsistencia si la Function falla silenciosamente |
