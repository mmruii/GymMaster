# Contract: Reglas Firestore — Home / stats/global

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Regla de `stats/{document}`

```
match /stats/{document} {
  allow read: if request.auth != null
              && request.auth.token.role == "admin";
  allow write: if false;
  // Las Cloud Functions usan Admin SDK y bypasean estas rules
}
```

## Garantías

| Condición | Comportamiento |
|-----------|----------------|
| Admin autenticado lee `stats/global` | Permitido |
| Usuario regular lee `stats/global` | Denegado por Firestore rules |
| Cualquier cliente escribe `stats/global` | Denegado por Firestore rules |
| Cloud Function escribe `stats/global` | Permitido (Admin SDK bypasea rules) |

## Contrato del documento `stats/global`

```json
{
  "totalUsuarios": 0,
  "totalRutinas": 0
}
```

**Inicialización**: Manual desde Firebase Console o seed script antes del primer uso.
**Actualización**: Exclusivamente vía Cloud Functions con `FieldValue.increment(±1)`.
