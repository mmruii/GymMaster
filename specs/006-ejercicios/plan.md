# Implementation Plan: ABM de Ejercicios

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

CRUD de ejercicios dentro de una rutina. Campos: nombre, peso (float ≥ 0),
repeticiones (int > 0), series (int > 0, opcional), orden (int, opcional).
Ordenados por `orden` asc, desempatados por `fechaCreacion` asc. Al crear o
editar un ejercicio se actualiza `fechaModificacion` de la rutina padre.
El admin solo puede leer ejercicios ajenos.

## Technical Context

**Language/Version**: JavaScript / React 18
**Primary Dependencies**: firebase (Firestore SDK v10+), react-router-dom v6
**Storage**: Firestore — `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` (campos: nombre, peso, repeticiones, series?, orden?, fechaCreacion)
**Testing**: Manual — agregar/editar/eliminar ejercicios; verificar validaciones de peso negativo, rep ≤ 0 y nombre vacío; verificar que `fechaModificacion` de rutina se actualiza
**Target Platform**: Web — Firebase Hosting
**Project Type**: Web application (SPA)
**Performance Goals**: Listado de ejercicios carga < 2 s; escritura < 2 s
**Constraints**: `peso` es float ≥ 0 (acepta 12.5); `repeticiones` es int > 0; `orden` es int positivo opcional; actualización de `fechaModificacion` en la rutina padre en cada write de ejercicio; admin solo lectura en ejercicios ajenos
**Scale/Scope**: N ejercicios por rutina (sin límite); sin drag & drop en Fase 1; ejercicios mostrados como sub-módulos colapsables inline dentro de RutinaCard (no navegar a detalle para ver)

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Config en `.env`.
- [x] **III. Auth Firebase**: Custom Claim valida ownership en rules.
- [x] **IV. Mínimo Privilegio**: Reglas Firestore validan `peso >= 0`, `repeticiones > 0`, `nombre` no vacío. Admin solo `read` en `ejercicios` ajenos; `create/update/delete` solo al propietario.
- [x] **V. Fases ordenadas**: Requiere spec 005 (Rutinas) implementada.
- [x] **VI. Ownership por UID**: `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` — path canónico.

## Project Structure

### Documentation (this feature)

```text
specs/006-ejercicios/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── firestore-rules.md
```

### Source Code (repository root)

```text
src/
├── pages/
│   └── RutinaDetalle.jsx        ← detalle de una rutina + lista de ejercicios
│                                   (reutiliza ConfirmDialog de spec 005)
├── components/
│   ├── EjercicioCard.jsx        ← card de un ejercicio con acciones editar/eliminar
│   └── EjercicioForm.jsx        ← formulario crear/editar ejercicio
├── services/
│   └── ejercicios.js            ← getEjercicios, createEjercicio, updateEjercicio, deleteEjercicio
│                                   cada write también hace update de fechaModificacion en la rutina padre
└── App.jsx                      ← ruta /rutinas/:rutinaId → ProtectedRoute → RutinaDetalle.jsx

firestore.rules                  ← actualizado con reglas de ejercicios + validaciones
```

**Structure Decision**: `ejercicios.js` ejecuta las operaciones de ejercicios en un Firestore `batch` o `runTransaction` junto con la actualización de `fechaModificacion` de la rutina, garantizando que ambas escrituras son atómicas. Esto evita que la rutina quede con `fechaModificacion` desactualizada si falla la escritura del ejercicio.

## Complexity Tracking

Sin violaciones de constitución.
