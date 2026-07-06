# GymMaster

Aplicación web de gestión de gimnasio — React 18 + Vite + Firebase.

## Requisitos

- Node.js 20 LTS
- Firebase CLI: `npm install -g firebase-tools`

## Setup local

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Editar .env con las credenciales reales del proyecto Firebase

# 3. Levantar servidor de desarrollo
npm run dev
```

## Variables de entorno

Ver `.env.example`. **Nunca** commitear el archivo `.env`.

## Build y deploy

```bash
# Build de producción
npm run build

# Deploy a Firebase Hosting
firebase deploy --only hosting

# Deploy de reglas de Firestore
firebase deploy --only firestore:rules
```

## Fase 0 — Validación de infraestructura

La página principal lee el documento `test/connection` de Firestore y muestra:

- **"Conexión OK"** — infraestructura funcionando correctamente
- **Mensaje de error** — problema de conexión o configuración

Antes del primer deploy, crear el documento en la consola de Firebase:
- Colección: `test` / Documento: `connection` / Campo: `status = "ok"`
