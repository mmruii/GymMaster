# Contract: Reglas Firestore — Panel de Administración

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Reglas de `usuarios/{userId}` — Panel (amplía specs 003/004)

```
match /usuarios/{userId} {

  // Crear (spec 003): solo el propio usuario, rol forzado a "usuario"
  allow create: if request.auth != null
                && request.auth.uid == userId
                && request.resource.data.rol == "usuario"
                && request.resource.data.keys().hasOnly(["email","rol","fechaAlta"]);

  // Leer documento individual: propio usuario o admin
  allow get: if request.auth != null
             && (request.auth.uid == userId
                 || request.auth.token.role == "admin");

  // Listar colección completa: solo admin
  allow list: if request.auth != null
              && request.auth.token.role == "admin";

  // Update: usuario puede actualizar sus propios datos EXCEPTO el campo `rol`
  // El campo `rol` solo lo actualiza la Cloud Function via Admin SDK
  allow update: if request.auth != null
                && request.auth.uid == userId
                && !("rol" in request.resource.data.diff(resource.data).affectedKeys());

  // Delete: denegado para todos desde el cliente
  allow delete: if false;
}
```

## Garantías

| Operación | Quién puede | Validación |
|-----------|------------|-----------|
| `get` individual | Propio usuario o admin | Custom Claim |
| `list` colección | Solo admin | Custom Claim `role == "admin"` |
| `update` campo `rol` | Nadie desde cliente | Campo excluido en `allow update` |
| `update` campo `rol` | Cloud Function (Admin SDK) | Bypasea rules |
| `delete` | Nadie desde cliente | `allow delete: if false` |
