# Implementation Plan: Home / Dashboard

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Dashboard post-login con contenido diferenciado por rol. Usuario regular ve email,
rol, cantidad de rutinas propias y nombre/fecha de la última rutina modificada.
Admin ve email, rol, estadísticas globales (totales de usuarios y rutinas calculados
en tiempo real con `getCountFromServer`) y acceso al panel de administración. Admin nunca tiene rutinas propias.

## Technical Context

**Language/Version**: JavaScript / React 18
**Primary Dependencies**: firebase (Firestore SDK v10+), react-router-dom v6
**Storage**: Firestore — `usuarios/{uid}` (datos del usuario); `usuarios/{uid}/rutinas` (resumen usuario regular); colección `usuarios` + collection group `rutinas` (conteo en tiempo real para admin)
**Testing**: Manual — login con rol "usuario" y verificar resumen; login con rol "admin" y verificar estadísticas globales y ausencia de resumen personal
**Target Platform**: Web — Firebase Hosting
**Project Type**: Web application (SPA)
**Performance Goals**: Home carga < 3 s (incluyendo datos de Firestore)
**Constraints**: Estadísticas globales calculadas con `getCountFromServer` en tiempo real (plan Spark — sin Cloud Functions); rol refleja cambio solo en próximo login o refresco de token (~1h); admin sin rutinas propias
**Scale/Scope**: 2 vistas diferenciadas (usuario/admin); sin gráficos ni historiales

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Config en `.env`.
- [x] **III. Auth Firebase**: Custom Claim `role` del token determina contenido mostrado.
- [x] **IV. Mínimo Privilegio**: Colección `usuarios` y collection group `rutinas` accesibles en conteo solo para admin (regla `isAdmin()` en Firestore). Datos de usuario regular accesibles solo al propio uid. Deny-by-default.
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
│   └── stats.js                 ← getGlobalStats (getCountFromServer en tiempo real) + getUserSummary
└── App.jsx                      ← ruta /home → ProtectedRoute → Home.jsx

firestore.rules                  ← regla isAdmin() para collection group rutinas + colección usuarios
```

**Structure Decision**: `Home.jsx` lee el campo `rol` del documento Firestore del usuario (via `useAuth`) para decidir qué componente renderizar. Las estadísticas globales se calculan en tiempo real al montar `AdminDashboard` usando `getCountFromServer` — una sola lectura, sin listener en tiempo real. No se usa `stats/global` (requería Cloud Functions, no disponibles en plan Spark).

## Complexity Tracking

Sin violaciones de constitución.
