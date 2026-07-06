# Contract: Cloud Function callable — changeUserRole

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Función: `changeUserRole`

**Tipo**: `onCall` (callable)
**Runtime**: Node.js 20

## Input

```typescript
{
  targetUid: string,   // uid del usuario cuyo rol se cambia
  newRole: "admin" | "usuario"
}
```

## Output (éxito)

```json
{ "success": true }
```

## Errores

| Código HttpsError | Condición |
|------------------|-----------|
| `permission-denied` | El caller no tiene Custom Claim `role == "admin"` |
| `invalid-argument` | `context.auth.uid === data.targetUid` (admin intenta cambiar su propio rol) |
| `invalid-argument` | `newRole` no es `"admin"` ni `"usuario"` |
| `not-found` | `targetUid` no existe en Firebase Auth |
| `internal` | Error inesperado en `setCustomUserClaims` o en la actualización de Firestore |

## Comportamiento contractual

1. Verificar Custom Claim del caller → lanza `permission-denied` si no es admin.
2. Verificar que `targetUid !== callerUid` → lanza `invalid-argument` si son iguales.
3. Ejecutar en paralelo:
   - `admin.auth().setCustomUserClaims(targetUid, { role: newRole })`
   - `admin.firestore().doc(`usuarios/${targetUid}`).update({ rol: newRole })`
4. Retornar `{ success: true }`.

## Garantías

- Custom Claim y campo `rol` de Firestore siempre se actualizan juntos (paso 3 en paralelo).
- Si el paso 3 falla parcialmente, la función retorna error y el cliente puede reintentar.
- El nuevo rol solo toma efecto en el cliente del usuario afectado en su próximo login o refresco de token (~1h).
