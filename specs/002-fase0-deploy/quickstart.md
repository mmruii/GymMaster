# Quickstart: Fase 0 — Validación de deploy mínimo

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Node.js 18+ instalado
- Firebase CLI instalado (`npm install -g firebase-tools`)
- Cuenta de Firebase con proyecto creado (Auth + Firestore + Hosting habilitados)
- Documento `test/connection` creado en Firestore con campo `status: "ok"`

---

## Configuración inicial

1. Copiar `.env.example` a `.env` y rellenar con las credenciales del proyecto Firebase.
2. Ejecutar `npm install` en la raíz del proyecto.
3. Ejecutar `firebase login` y `firebase use <project-id>`.

---

## Escenario 1 — Build local sin errores (SC-001)

```bash
npm run build
```

**Resultado esperado**: Proceso termina con código 0. Carpeta `dist/` generada sin errores ni warnings bloqueantes.

---

## Escenario 2 — Deploy manual a Firebase Hosting (SC-002)

```bash
firebase deploy --only hosting
```

**Resultado esperado**: Output incluye `Hosting URL: https://<project-id>.web.app`. La URL es accesible en < 5 s.

---

## Escenario 3 — Página cargada muestra "Conexión OK" (SC-003)

1. Abrir la URL pública en un navegador.
2. Abrir DevTools → Console.

**Resultado esperado**:
- Pantalla muestra el mensaje de confirmación de deploy (ej. "Gimnasio Web — Deploy OK").
- Pantalla muestra "Conexión OK" (lectura de `test/connection` exitosa).
- Console no muestra errores.

---

## Escenario 4 — Credenciales no expuestas (SC-004)

```bash
git log --all --full-history -- .env
git grep -r "apiKey\|authDomain\|projectId" -- "*.js" "*.jsx" "*.ts" "*.tsx"
```

**Resultado esperado**:
- `git log` no muestra ningún commit que incluya `.env`.
- `git grep` no encuentra valores hardcodeados de credenciales Firebase en el código fuente.

---

## Escenario 5 — Variables de entorno faltantes muestran error descriptivo

1. Renombrar temporalmente `.env` a `.env.bak`.
2. Ejecutar `npm run dev`.

**Resultado esperado**: La app muestra un mensaje de configuración faltante, no un error de runtime genérico como `TypeError: Cannot read property of undefined`.

3. Restaurar: renombrar `.env.bak` a `.env`.
