# Implementation Plan: ABM de Rutinas

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

CRUD completo de rutinas de entrenamiento propias del usuario, con listado ordenado
por `fechaCreacion` descendente y diferenciación de permisos por rol. El admin
accede a rutinas de cualquier usuario vía selector. La eliminación en cascada
de ejercicios es ejecutada por una Cloud Function disparada al borrarse el documento.

## Technical Context

**Language/Version**: JavaScript / React 18; Cloud Functions for Firebase (Node.js 20)
**Primary Dependencies**: firebase (Firestore SDK v10+), react-router-dom v6, firebase-functions (para cascada)
**Storage**: Firestore — `usuarios/{uid}/rutinas/{rutinaId}` (campos: nombre, descripcion, fechaCreacion, fechaModificacion, uid)
**Testing**: Manual — crear, editar, eliminar rutinas propias; verificar que admin ve selector directo; verificar que ejercicios se eliminan en cascada
**Target Platform**: Web — Firebase Hosting + Cloud Functions
**Project Type**: Web application (SPA) + Cloud Function (Node.js)
**Performance Goals**: Listado carga < 3 s; escritura < 2 s
**Constraints**: Orden por `fechaCreacion` desc; `fechaModificacion` actualizada por cualquier cambio; eliminación cascada vía Cloud Function (no cliente); admin no puede editar nombre/descripción ajenos
**Scale/Scope**: N rutinas por usuario (sin límite); selector de usuario para admin. Ejercicios se muestran inline en la tarjeta de rutina como sub-módulos colapsables. El campo `descripcion` eliminado de la UI (mantenido en el modelo de datos).

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK + Cloud Functions. La Cloud Function es parte del ecosistema Firebase; no es un backend propio adicional.
- [x] **II. Cero Hardcodeo**: Config en `.env`; Functions usa config del proyecto Firebase.
- [x] **III. Auth Firebase**: Custom Claim del token valida permisos de lectura y escritura.
- [x] **IV. Mínimo Privilegio**: Reglas Firestore: usuario lee/escribe solo `usuarios/{uid}/rutinas/*` propio. Admin (Custom Claim) puede leer y eliminar rutinas de cualquier uid, pero no hacer `update` de nombre/descripcion en documentos ajenos.
- [x] **V. Fases ordenadas**: Requiere specs 003 y 004 implementadas.
- [x] **VI. Ownership por UID**: `usuarios/{uid}/rutinas/{rutinaId}` — path canónico. `firestore.rules` versionado.

## Project Structure

### Documentation (this feature)

```text
specs/005-rutinas/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    ├── firestore-rules.md
    └── cloud-function-cascade.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── Rutinas.jsx              ← listado + botones crear/editar/eliminar
│                                   selector de usuario si rol == admin
├── components/
│   ├── RutinaCard.jsx           ← card de una rutina con acciones
│   ├── RutinaForm.jsx           ← formulario crear/editar
│   └── ConfirmDialog.jsx        ← diálogo de confirmación reutilizable
├── services/
│   └── rutinas.js               ← getRutinas, createRutina, updateRutina, deleteRutina
└── App.jsx                      ← ruta /rutinas → ProtectedRoute → Rutinas.jsx

functions/
├── index.js                     ← Cloud Function: onDocumentDeleted para rutinas/{rutinaId}
└── package.json

firestore.rules                  ← actualizado con reglas de rutinas
```

**Structure Decision**: `Rutinas.jsx` maneja el estado del selector de usuario (solo visible para admin). `services/rutinas.js` abstrae todas las queries de Firestore. La Cloud Function `deleteEjerciciosOnRutinaDelete` se dispara en `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")` y borra la subcolección `ejercicios` en batch.

## Complexity Tracking

| Violación | Por qué es necesario | Alternativa rechazada |
|-----------|---------------------|-----------------------|
| Cloud Function para cascada | Firestore no elimina subcolecciones automáticamente al borrar el documento padre | Cliente borrando uno a uno: no atómico, falla silenciosa si se pierde conexión a mitad; batch desde cliente: requiere leer toda la subcolección primero, costoso en escrituras |
