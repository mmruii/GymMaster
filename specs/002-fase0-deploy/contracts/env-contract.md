# Contract: Variables de entorno

**Feature**: [spec.md](../spec.md) | **Date**: 2026-07-06

## Contrato de configuración del entorno

Todas las variables listadas DEBEN existir en `.env` (gitignored) antes de ejecutar `npm run dev` o `npm run build`. El archivo `.env.example` documenta esta lista sin valores reales.

| Variable                            | Requerida | Descripción                             |
|-------------------------------------|-----------|-----------------------------------------|
| `VITE_FIREBASE_API_KEY`             | sí        | API Key del proyecto Firebase           |
| `VITE_FIREBASE_AUTH_DOMAIN`         | sí        | Auth domain (ej. `proyecto.firebaseapp.com`) |
| `VITE_FIREBASE_PROJECT_ID`          | sí        | ID del proyecto Firebase                |
| `VITE_FIREBASE_STORAGE_BUCKET`      | sí        | Storage bucket (puede ser vacío si no se usa Storage) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sí        | Sender ID de FCM                        |
| `VITE_FIREBASE_APP_ID`              | sí        | App ID del proyecto Firebase            |

## Comportamiento contractual

- Si alguna variable está ausente o vacía, la app DEBE mostrar un mensaje de configuración faltante explícito, NO un error de runtime genérico.
- Ninguna variable de entorno con valor real DEBE aparecer en ningún archivo versionado en git.
- El prefijo `VITE_` es obligatorio para que Vite exponga las variables al bundle del cliente.
