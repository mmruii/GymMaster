# Quickstart: Panel de Administración

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Todas las specs anteriores (003–007) implementadas.
- Firebase Emulator Suite corriendo: `firebase emulators:start --only auth,firestore,functions`
- Proyecto corriendo localmente: `npm run dev`
- Al menos: 1 cuenta admin, 2 cuentas de usuario regular con rutinas creadas.

---

## Escenario 1 — Listado de usuarios visible para admin

1. Iniciar sesión con cuenta admin.
2. Navegar a `/admin`.

**Resultado esperado**: Listado de todos los usuarios con email, rol y fechaAlta. Botones "Cambiar rol" y "Ver rutinas" por cada fila.

---

## Escenario 2 — Usuario regular no puede acceder al panel

1. Iniciar sesión con usuario regular.
2. Navegar a `/admin`.

**Resultado esperado**: Redirigido a `/home`. El panel no es accesible. Las reglas Firestore también deniegan cualquier query directa a la colección `usuarios`.

---

## Escenario 3 — Cambiar rol de usuario → admin

1. Como admin, en el listado hacer clic en "Cambiar rol" de un usuario regular.
2. Confirmar cambio a "admin".

**Resultado esperado**:
- El listado actualiza el rol del usuario a "admin".
- En Emulator Firestore: `usuarios/{uid}.rol` = `"admin"`.
- Al iniciar sesión con ese usuario, `getIdTokenResult().claims.role` = `"admin"`.

---

## Escenario 4 — Cambiar rol de admin → usuario

1. Como admin (admin A), en el listado hacer clic en "Cambiar rol" de otro admin (admin B).
2. Confirmar cambio a "usuario".

**Resultado esperado**:
- Rol de admin B actualizado a "usuario" en el listado y en Firestore.
- Admin B no puede acceder al panel en su próxima sesión.

---

## Escenario 5 — Admin no puede cambiar su propio rol

1. Como admin, intentar hacer clic en "Cambiar rol" de la propia fila del admin.

**Resultado esperado**: El botón está deshabilitado o muestra un error. La Cloud Function retorna `HttpsError("invalid-argument", ...)` si se intenta de todas formas.

---

## Escenario 6 — "Ver rutinas" redirige a Rutinas con usuario pre-seleccionado

1. En el listado del panel, hacer clic en "Ver rutinas" del usuario B.

**Resultado esperado**: Redirigido a `/rutinas` con el usuario B pre-seleccionado en el selector. Las rutinas de B son visibles.

---

## Escenario 7 — Cloud Function falla: comportamiento del cliente

1. En Emulator, simular fallo de la Cloud Function `changeUserRole` (ej. deshabilitar la función en el emulador).
2. Intentar cambiar el rol de un usuario.

**Resultado esperado**: El cliente muestra un mensaje de error. El rol en Firestore y el Custom Claim no cambian (sin estado parcial).
