# Contract: Reglas Firestore — Ejercicios

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Reglas de `ejercicios/{ejercicioId}`

```
match /usuarios/{userId}/rutinas/{rutinaId}/ejercicios/{ejercicioId} {

  allow create, update:
    if request.auth != null
    && request.auth.uid == userId
    && request.resource.data.nombre.trim() != ""
    && request.resource.data.peso is number
    && request.resource.data.peso >= 0
    && request.resource.data.repeticiones is int
    && request.resource.data.repeticiones > 0;

  allow read:
    if request.auth != null
    && (request.auth.uid == userId
        || request.auth.token.role == "admin");

  allow delete:
    if request.auth != null
    && request.auth.uid == userId;
}
```

## Validaciones garantizadas por las reglas

| Campo | Validación | Fuente de verdad |
|-------|-----------|-----------------|
| nombre | No vacío, no solo espacios (`trim() != ""`) | Reglas Firestore |
| peso | Número ≥ 0, acepta decimales | Reglas Firestore |
| repeticiones | Entero > 0 | Reglas Firestore |
| series | Sin validación en rules (opcional) | Solo frontend |
| orden | Sin validación en rules (opcional) | Solo frontend |

## Permisos por rol

| Operación | Usuario propietario | Admin | Otro usuario |
|-----------|--------------------|----|---------|
| read | ✅ | ✅ (solo lectura) | ❌ |
| create | ✅ | ❌ | ❌ |
| update | ✅ | ❌ | ❌ |
| delete individual | ✅ | ❌ | ❌ |
| delete por cascada | — | ✅ (via Cloud Function) | — |
