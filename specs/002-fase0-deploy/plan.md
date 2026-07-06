# Implementation Plan: Fase 0 — Validación de deploy mínimo

**Branch**: `001-gimnasio-web` | **Date**: 2026-07-06 | **Spec**: [spec.md](./spec.md)

## Summary

Crear y desplegar una aplicación React mínima en Firebase Hosting que valide
toda la cadena de infraestructura: compilación local, variables de entorno,
lectura real a Firestore y hosting público accesible. Sin lógica de negocio.

## Technical Context

**Language/Version**: JavaScript / React 18 — Vite 6+. Node.js 20 LTS requerido. Firebase CLI latest (`npm i -g firebase-tools`).
**Primary Dependencies**: firebase SDK v10+, react ^18, react-dom ^18, @vitejs/plugin-react
**Storage**: Firestore — documento de prueba `test/connection` con `{ status: "ok" }`
**Testing**: Manual — abrir URL pública; verificar "Conexión OK" en pantalla
**Target Platform**: Web — Firebase Hosting (CDN global)
**Project Type**: Web application (SPA)
**Performance Goals**: Build < 2 min; URL accesible < 5 s
**Constraints**: Cero credenciales en código; `.env` en `.gitignore`; sin GitHub Actions; timeout de Firestore = 5 s; build target `es2020`; navegadores modernos últimos 2 años
**Scale/Scope**: 1 página estática de validación

## Constitution Check

- [x] **I. Stack**: React + Firebase SDK. Sin backend propio.
- [x] **II. Cero Hardcodeo**: Toda config de Firebase va en `.env`; `.env.example` presente.
- [x] **III. Auth Firebase**: No aplica en Fase 0 (sin autenticación).
- [x] **IV. Mínimo Privilegio**: No aplica en Fase 0 (sin reglas de negocio). El documento de prueba tendrá regla de lectura pública temporal, documentada.
- [x] **V. Fases ordenadas**: Esta ES Fase 0. Prerequisito de todo lo demás.
- [x] **VI. Ownership por UID**: No aplica en Fase 0.

## Project Structure

### Documentation (this feature)

```text
specs/002-fase0-deploy/
├── plan.md         ← este archivo
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── env-contract.md
```

### Source Code (repository root)

```text
/                          ← raíz del proyecto
├── public/
│   └── index.html
├── src/
│   ├── App.jsx            ← componente único: muestra estado de conexión
│   ├── firebase.js        ← inicialización del SDK con variables de entorno
│   └── main.jsx           ← entry point
├── .env.example           ← lista de variables necesarias (sin valores)
├── .env                   ← valores reales (en .gitignore)
├── .gitignore
├── package.json
├── vite.config.js         ← o equivalente CRA
└── firebase.json          ← configuración de Firebase Hosting
```

**Structure Decision**: SPA de un solo componente. Sin rutas, sin contexto, sin componentes adicionales. El objetivo es únicamente validar la cadena build → hosting → Firestore.

## Complexity Tracking

Sin violaciones de constitución.
