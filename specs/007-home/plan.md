# Implementation Plan: Home / Dashboard

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Dashboard post-login con contenido diferenciado por rol. Usuario regular ve email,
rol, cantidad de rutinas propias y nombre/fecha de la última rutina modificada.
Admin ve email, rol, estadísticas globales (totales de usuarios y rutinas desde
`stats/global`) y acceso al panel de administración. Admin nunca tiene rutinas propias.

## Technical Context

**Language/Version**: JavaScript / React 18
**Primary Dependencies**: firebase (Firestore SDK v10+), react-router-dom v6
**Storage**: Firestore — `usuarios/{uid}` (datos del usuario); `usuarios/{uid}/rutinas` (resumen usuario regular); `stats/global` (contadores pre-calculados para admin)
**Testing**: Manual — login con rol "usuario" y verificar resumen; login con rol "admin" y verificar estadísticas globales y ausencia de resumen personal
**Target Platform**: Web — Firebase Hosting
**Project Type**: Web application (SPA)
**Performance Goals**: Home carga < 3 s (incluyendo datos de Firestore)
**Constraints**: Estadísticas globales desde `stats/global` (no queries en tiempo real a colecciones); rol refleja cambio solo en próximo login o refresco de token (~1h); admin sin rutinas propias
**Scale/Scope**: 2 vistas diferenciadas (usuario/admin); sin gráficos ni historiales

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Config en `.env`.
- [x] **III. Auth Firebase**: Custom Claim `role` del token determina contenido mostrado.
- [x] **IV. Mínimo Privilegio**: `stats/global` accesible solo para Custom Claim `role == "admin"`. Datos de usuario regular accesibles solo al propio uid. Deny-by-default.
- [x] **V. Fases ordenadas**: Requiere specs 003, 004 y 005 implementadas.
- [x] **VI. Ownership por UID**: Datos de resumen del usuario leídos de `usuarios/{uid}/rutinas`.

## Project Structure

### Documentation (this feature)

```text
specs/007-home/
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
│   └── Home.jsx                 ← dashboard; renderiza UserDashboard o AdminDashboard según rol
├── components/
│   ├── UserDashboard.jsx        ← resumen personal: email, rol, nº rutinas, última modificada
│   └── AdminDashboard.jsx       ← estadísticas globales + acceso al panel admin
├── services/
│   └── stats.js                 ← getGlobalStats (lee stats/global) + getUserSummary
└── App.jsx                      ← ruta /home → ProtectedRoute → Home.jsx

firestore.rules                  ← regla de lectura de stats/global solo para admin
```

**Structure Decision**: `Home.jsx` lee el Custom Claim del token (`user.getIdTokenResult()`) para decidir qué componente renderizar. `stats/global` se lee una sola vez al montar (no listener en tiempo real), ya que es un contador pre-calculado que se actualiza por Cloud Function.

## Complexity Tracking

Sin violaciones de constitución.
