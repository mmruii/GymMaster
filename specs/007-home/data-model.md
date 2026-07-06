# Data Model: Home / Dashboard

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

## Estadísticas globales para admin

> **Nota 2026-07-06**: El diseño original usaba un documento `stats/global` mantenido por
> Cloud Functions. Se descartó porque el plan Spark no permite Cloud Functions. Las
> estadísticas se calculan ahora en tiempo real en el cliente.

| Dato           | Query                                                                          |
|----------------|--------------------------------------------------------------------------------|
| totalUsuarios  | `getCountFromServer(collection(db, 'usuarios'))`                               |
| totalRutinas   | `getCountFromServer(collectionGroup(db, 'rutinas'))`                           |

**Permisos requeridos en `firestore.rules`**:
- `usuarios` — `allow list: if isAdmin()` (ya presente en spec 003)
- `/{path=**}/rutinas/{rutinaId}` — `allow list: if isAdmin()` (collection group, añadido en fix 2026-07-06)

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
// Collection group para contar rutinas globalmente (solo admin)
match /{path=**}/rutinas/{rutinaId} {
  allow list: if isAdmin();
}

// Estadísticas globales: stats/global ya no se usa; regla mantenida por compatibilidad
match /stats/{document} {
  allow read:  if isAdmin();
  allow write: if false;
}
```
