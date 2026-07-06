# Data Model: Fase 0 — Validación de deploy mínimo

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `test/connection` — Documento de prueba de conexión Firestore

| Campo   | Tipo   | Requerido | Descripción                          |
|---------|--------|-----------|--------------------------------------|
| status  | string | sí        | Valor fijo: `"ok"`                   |

**Path**: `test/connection`
**Propósito**: Lectura de validación en Fase 0. Sin relación con entidades de negocio.
**Creado**: Manualmente desde Firebase Console o CLI antes de Fase 0.
**Eliminado**: Puede mantenerse en el sistema sin impacto; no lo leen las features de Fase 1+.

---

## Variables de entorno

| Variable                       | Uso                                 |
|-------------------------------|-------------------------------------|
| `VITE_FIREBASE_API_KEY`        | API Key del proyecto Firebase       |
| `VITE_FIREBASE_AUTH_DOMAIN`    | Auth domain del proyecto            |
| `VITE_FIREBASE_PROJECT_ID`     | ID del proyecto Firebase            |
| `VITE_FIREBASE_STORAGE_BUCKET` | Storage bucket (puede quedar vacío) |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de FCM              |
| `VITE_FIREBASE_APP_ID`         | App ID del proyecto Firebase        |

**Nota**: Todos con prefijo `VITE_` para que Vite los exponga al bundle del cliente.

---

## Reglas Firestore (Fase 0)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Documento de prueba: lectura pública temporal solo en Fase 0
    match /test/{document} {
      allow read: if true;
      allow write: if false;
    }
    // Todo lo demás: denegado
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

**Nota**: La regla `allow read: if true` en `/test` es temporal. Se reemplaza por deny-by-default completo en Fase 1 cuando se establece autenticación.
