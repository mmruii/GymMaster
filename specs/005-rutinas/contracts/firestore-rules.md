# Contract: Reglas Firestore — Rutinas

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Reglas de `usuarios/{userId}/rutinas/{rutinaId}`

```
match /usuarios/{userId}/rutinas/{rutinaId} {

  allow create:
    if request.auth != null
    && request.auth.uid == userId
    && request.resource.data.nombre.trim() != ""
    && request.resource.data.uid == request.auth.uid;

  allow read:
    if request.auth != null
    && (request.auth.uid == userId
        || request.auth.token.role == "admin");

  // Update: solo propietario; admin no puede editar nombre/descripción ajenos
  allow update:
    if request.auth != null
    && request.auth.uid == userId
    && (request.resource.data.nombre == null
        || request.resource.data.nombre.trim() != "");

  // Delete: propietario o admin
  allow delete:
    if request.auth != null
    && (request.auth.uid == userId
        || request.auth.token.role == "admin");
}
```

## Permisos por rol

| Operación | Usuario propietario | Admin | Otro usuario |
|-----------|--------------------|----|---------|
| read | ✅ | ✅ | ❌ |
| create | ✅ | ❌ | ❌ |
| update (nombre/desc) | ✅ | ❌ | ❌ |
| delete | ✅ | ✅ | ❌ |
