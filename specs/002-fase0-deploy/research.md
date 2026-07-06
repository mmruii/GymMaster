# Research: Fase 0 — Validación de deploy mínimo

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Decisión 1 — Herramienta de build: Vite vs Create React App

**Decision**: Vite
**Rationale**: Vite tiene tiempos de arranque y build significativamente más rápidos que CRA. CRA está en modo mantenimiento (sin actualizaciones activas). Para un proyecto nuevo en 2026, Vite es el estándar de facto para SPAs React.
**Alternatives considered**: Create React App — rechazado por ser legacy y lento en builds.

---

## Decisión 2 — Versión del SDK de Firebase

**Decision**: Firebase SDK v10+ (modular)
**Rationale**: La API modular permite tree-shaking, reduciendo el bundle final. Compatible con Vite. Firebase v9+ usa imports de funciones individuales (`getFirestore`, `doc`, `getDoc`) en lugar del SDK compat.
**Alternatives considered**: Firebase SDK compat (v8 style) — rechazado por mayor bundle size y menor soporte futuro.

---

## Decisión 3 — Documento de prueba en Firestore

**Decision**: Documento `test/connection` con un campo `status: "ok"` y una regla Firestore de lectura pública temporal (`allow read: if true` solo para esta colección `test`).
**Rationale**: Permite validar la cadena de conexión sin requerir autenticación en Fase 0. La regla se documenta como temporal y se reemplaza en Fase 1 cuando se establece deny-by-default completo.
**Alternatives considered**: Lectura autenticada — rechazado porque Fase 0 aún no tiene Auth implementado, lo que crearía una dependencia circular.

---

## Decisión 4 — Variables de entorno en Vite

**Decision**: Prefijo `VITE_` para todas las variables de entorno expuestas al cliente (ej. `VITE_FIREBASE_API_KEY`).
**Rationale**: Vite solo expone al bundle las variables con prefijo `VITE_`. Variables sin prefijo no llegan al cliente, lo que previene exposición accidental de secrets.
**Alternatives considered**: Variables sin prefijo — rechazadas; Vite las ignora en el cliente, causaría errores de `undefined` en runtime.

---

## Decisión 5 — Estructura de `firebase.json` para Hosting

**Decision**: `firebase.json` con `hosting.public: "dist"` (output de Vite), `hosting.rewrites: [{ "source": "**", "destination": "/index.html" }]` para SPA routing.
**Rationale**: El rewrite es necesario para que las rutas de react-router-dom funcionen correctamente al acceder directamente a una URL (en Fase 0 no hay rutas, pero se establece la configuración correcta desde el inicio).
**Alternatives considered**: Sin rewrite — rechazado; en Fase 1 las rutas darían 404 al recargar.
