# Data Model: Home / Dashboard

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `stats/global` — Contadores globales de la plataforma

| Campo          | Tipo   | Requerido | Descripción                                         |
|----------------|--------|-----------|-----------------------------------------------------|
| totalUsuarios  | number | sí        | Total de documentos en la colección `usuarios`. Mantenido por Cloud Function. |
| totalRutinas   | number | sí        | Total de rutinas en toda la plataforma. Mantenido por Cloud Function. |

**Path**: `stats/global` (documento único, ID fijo `"global"`).
**Creado**: Manualmente o por seed script antes de que se creen los primeros usuarios.
**Actualizado por**: Cloud Functions con `FieldValue.increment(±1)`:
- `onDocumentCreated("usuarios/{uid}")` → `totalUsuarios += 1`
- `onDocumentCreated("usuarios/{uid}/rutinas/{rutinaId}")` → `totalRutinas += 1`
- `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")` → `totalRutinas -= 1`

---

## Datos del resumen para usuario regular

No hay entidad nueva. El resumen se calcula en el cliente a partir de la colección
`usuarios/{uid}/rutinas` ya definida en spec 005:

| Dato                    | Query                                                                      |
|-------------------------|----------------------------------------------------------------------------|
| Total de rutinas        | `getCountFromServer(collection(db, `usuarios/${uid}/rutinas`))`            |
| Última rutina modificada| `query(..., orderBy("fechaModificacion", "desc"), limit(1))`               |

---

## Reglas Firestore (acumulativas — añade a specs 003–006)

```
// Estadísticas globales: solo lectura para admin
match /stats/{document} {
  allow read: if request.auth != null
              && request.auth.token.role == "admin";
  allow write: if false;  // solo Cloud Functions (Admin SDK bypasea rules)
}
```

---

## Cloud Functions adicionales (spec 007)

| Trigger | Acción |
|---------|--------|
| `onDocumentCreated("usuarios/{uid}")` | `stats/global.totalUsuarios += 1` |
| `onDocumentCreated("usuarios/{uid}/rutinas/{rutinaId}")` | `stats/global.totalRutinas += 1` |
| `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")` | `stats/global.totalRutinas -= 1` |

**Nota**: Estos triggers son complementarios al trigger de eliminación en cascada de spec 005.
