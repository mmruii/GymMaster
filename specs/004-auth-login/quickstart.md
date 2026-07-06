# Quickstart: Login y gestión de sesión

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Fase 0 desplegada. Spec 003 (Register) implementada.
- Firebase Emulator Suite corriendo: `firebase emulators:start --only auth,firestore`
- Proyecto corriendo localmente: `npm run dev`
- Al menos un usuario registrado en el emulador.

---

## Escenario 1 — Login exitoso y redirect a Home

1. Navegar a `/login`.
2. Ingresar credenciales válidas.
3. Enviar formulario.

**Resultado esperado**: Redirigido a `/home`. Sesión activa verificable en DevTools → Application → Local Storage (token de Firebase presente).

---

## Escenario 2 — Sesión persiste al cerrar y reabrir el navegador

1. Completar escenario 1.
2. Cerrar el navegador completamente.
3. Abrir el navegador y navegar a `http://localhost:5173`.

**Resultado esperado**: La app detecta la sesión activa y redirige a `/home` sin pedir login.

---

## Escenario 3 — Redirect al destino original post-login

1. Sin sesión activa, navegar directamente a `/rutinas`.
2. La app redirige a `/login`.
3. Iniciar sesión con credenciales válidas.

**Resultado esperado**: Redirigido a `/rutinas` (no a `/home`).

---

## Escenario 4 — Reparación de documento Firestore faltante

1. En Emulator UI → Firestore, eliminar el documento `usuarios/{uid}` de un usuario existente.
2. Iniciar sesión con ese usuario.

**Resultado esperado**: La app recrea el documento `usuarios/{uid}` con `email`, `rol: "usuario"` y `fechaAlta` antes de redirigir a Home. Verificar en Emulator UI.

---

## Escenario 5 — Rutas protegidas sin sesión redirigen a Login

Sin sesión activa, intentar navegar a:
- `http://localhost:5173/home`
- `http://localhost:5173/rutinas`
- `http://localhost:5173/admin`

**Resultado esperado**: Las tres rutas redirigen a `/login`.

---

## Escenario 6 — Ruta admin sin rol admin redirige a Home

1. Iniciar sesión con cuenta de rol "usuario".
2. Navegar a `/admin` directamente.

**Resultado esperado**: Redirigido a `/home`. No se accede al panel.

---

## Escenario 7 — Cierre de sesión

1. Con sesión activa en `/home`, hacer clic en "Cerrar sesión".
2. Intentar navegar a `/home`.

**Resultado esperado**: Sesión terminada. Navegación a `/home` redirige a `/login`. Token eliminado de Local Storage.

---

## Escenario 8 — Recuperación de contraseña

1. En `/login`, hacer clic en "Olvidé mi contraseña".
2. Ingresar email.

**Resultado esperado**: Confirmación de envío mostrada, sin revelar si el email existe. (En emulador, verificar log de Functions que el email fue "enviado".)
