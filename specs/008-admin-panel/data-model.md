# Data Model: Panel de Administración

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `usuarios/{uid}` — Documento de usuario (ampliación desde spec 003)

No se añaden campos nuevos. El panel lee los campos ya existentes:

| Campo     | Tipo      | Descripción                            |
|-----------|-----------|----------------------------------------|
| email     | string    | Email del usuario                      |
| rol       | string    | `"usuario"` o `"admin"`                |
| fechaAlta | timestamp | Fecha de registro                      |

El campo `rol` es **actualizado** por la Cloud Function callable `changeUserRole`.

---

## Cloud Function callable: `changeUserRole`

**Nombre**: `changeUserRole`
**Tipo**: `onCall` (callable)
**Input**: `{ targetUid: string, newRole: "admin" | "usuario" }`
**Output**: `{ success: true }` o error `HttpsError`

### Flujo interno

```
[Cliente admin llama changeUserRole({ targetUid, newRole })]
        │
        ▼
1. Verificar context.auth.token.role === "admin"
        │ no → HttpsError("permission-denied", "Solo admins pueden cambiar roles")
        │ sí
        ▼
2. Verificar context.auth.uid !== targetUid
        │ iguales → HttpsError("invalid-argument", "Un admin no puede cambiar su propio rol")
        │ distintos
        ▼
3. Promise.all([
     admin.auth().setCustomUserClaims(targetUid, { role: newRole }),
     admin.firestore().doc(`usuarios/${targetUid}`).update({ rol: newRole })
   ])
        │ error → HttpsError("internal", "Error al actualizar el rol")
        │ éxito
        ▼
4. return { success: true }
```

---

## Reglas Firestore (acumulativas — amplía spec 004)

```
match /usuarios/{userId} {
  // ... reglas de create/read de specs 003/004 ...

  // Update del campo rol: SOLO desde Cloud Function (Admin SDK bypasea rules)
  // La regla siguiente impide que el cliente actualice rol directamente:
  allow update: if request.auth != null
                && request.auth.uid == userId
                && !("rol" in request.resource.data.diff(resource.data).affectedKeys());
                // El usuario puede actualizar otros campos propios pero no `rol`

  // El Admin SDK (Cloud Function) bypasea estas rules; puede hacer update de rol
}

// Colección completa de usuarios: solo listado para admin
// (La regla de lectura individual ya incluye admin desde spec 004)
// Para queries sobre la colección completa, se valida en el nivel de colección:
match /usuarios/{userId} {
  allow list: if request.auth != null
              && request.auth.token.role == "admin";
}
```

**Nota sobre `allow list`**: En Firestore, `allow read` cubre tanto `get` (documento individual) como `list` (query sobre colección). Separar `allow list` para admin permite que el admin haga queries sobre toda la colección sin afectar el `get` individual (que también permite al propio usuario).
