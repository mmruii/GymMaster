# Quickstart: Home / Dashboard

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Specs 003, 004 y 005 implementadas.
- Firebase Emulator Suite corriendo: `firebase emulators:start --only auth,firestore,functions`
- Proyecto corriendo localmente: `npm run dev`
- Documento `stats/global` inicializado en Firestore con `{ totalUsuarios: 0, totalRutinas: 0 }`.

---

## Escenario 1 — Dashboard del usuario regular con rutinas

1. Iniciar sesión con usuario regular que tiene al menos 2 rutinas.
2. Navegar a `/home`.

**Resultado esperado**:
- Email del usuario visible.
- Rol "usuario" visible.
- Número correcto de rutinas propias.
- Nombre o fecha de la última rutina modificada visible.
- Acceso rápido a "Mis Rutinas" presente.
- NO se muestra acceso al panel admin ni estadísticas globales.

---

## Escenario 2 — Dashboard del usuario regular sin rutinas

1. Iniciar sesión con usuario regular sin rutinas.
2. Navegar a `/home`.

**Resultado esperado**: Mensaje de estado vacío visible con invitación a crear la primera rutina. Sin errores.

---

## Escenario 3 — Dashboard del admin

1. Iniciar sesión con cuenta admin.
2. Navegar a `/home`.

**Resultado esperado**:
- Email y rol "admin" visibles.
- Total de usuarios registrados visible (desde `stats/global`).
- Total de rutinas en la plataforma visible.
- Acceso al panel de administración visible.
- NO se muestra resumen personal de rutinas.

---

## Escenario 4 — Estadísticas globales se actualizan (Cloud Functions)

1. Con sesión de admin en `/home`, abrir en otra pestaña sesión de usuario regular y crear una rutina.
2. Navegar a otra página y volver a `/home` con el admin.

**Resultado esperado**: El contador `totalRutinas` en `stats/global` se incrementó (visible en Emulator Firestore). Al recargar Home del admin, el nuevo total se refleja.

---

## Escenario 5 — Contenido de admin no visible para usuario regular

1. Iniciar sesión con usuario regular.
2. Navegar a `/home`.

**Resultado esperado**: No hay acceso al panel admin. No hay estadísticas globales. El Custom Claim del token es `role: "usuario"`.

---

## Escenario 6 — Error de carga de datos no rompe Home

1. En DevTools Network, bloquear las requests a Firestore.
2. Navegar a `/home`.

**Resultado esperado**: El saludo con email y rol se muestra (disponible desde el token). El resumen muestra un indicador de error o de carga, sin romper la pantalla completa.
