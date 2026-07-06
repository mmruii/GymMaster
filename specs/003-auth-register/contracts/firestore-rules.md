# Contract: Reglas Firestore — Registro

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Regla de creación de `usuarios/{uid}`

```
allow create: if request.auth != null
              && request.auth.uid == userId
              && request.resource.data.rol == "usuario"
              && request.resource.data.keys().hasOnly(["email","rol","fechaAlta"])
```

### Garantías

| Condición | Resultado si falla |
|-----------|--------------------|
| `request.auth != null` | Rechaza escritura de usuarios no autenticados |
| `request.auth.uid == userId` | El usuario solo puede crear su propio documento |
| `request.resource.data.rol == "usuario"` | Ningún cliente puede auto-asignarse `rol: "admin"` |
| `keys().hasOnly(...)` | No se permiten campos extra no declarados |

### Campos requeridos en el documento creado

| Campo     | Tipo      | Validación en rules |
|-----------|-----------|---------------------|
| email     | string    | Sin validación adicional (Firebase Auth garantiza el formato) |
| rol       | string    | Debe ser exactamente `"usuario"` |
| fechaAlta | timestamp | Sin validación adicional (serverTimestamp del cliente) |

## Regla de lectura de `usuarios/{uid}`

```
allow read: if request.auth != null
            && (request.auth.uid == userId
                || request.auth.token.role == "admin")
```
