# Contract: Route Guard

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Interfaz del componente `ProtectedRoute`

```jsx
<ProtectedRoute allowedRoles={["admin"]} />   // solo admin
<ProtectedRoute />                             // cualquier usuario autenticado
```

## Comportamiento contractual

| Estado del visitante | Ruta destino | Comportamiento |
|---------------------|--------------|----------------|
| No autenticado | cualquier ruta protegida | Guarda `location` en `state.from` → redirect `/login` |
| Autenticado, rol insuficiente | `/admin` | Redirect `/home` |
| Autenticado, rol válido | cualquier ruta | Renderiza `<Outlet />` |
| Autenticado | `/login` o `/register` | Redirect `/home` |

## Contrato de redirect post-login

```
location.state?.from?.pathname
  → si existe → redirect a esa ruta tras login exitoso
  → si no existe → redirect a "/home"
```

## Fuente de verdad del rol

El rol se lee de `user.getIdTokenResult().claims.role` (Custom Claim del token JWT de Firebase).
**Nunca** del campo `rol` del documento Firestore.
