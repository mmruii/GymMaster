# Quickstart: Registro de usuarios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Fase 0 desplegada y validada
- Firebase Emulator Suite instalado: `firebase emulators:start --only auth,firestore`
- Proyecto corriendo localmente: `npm run dev`

---

## Escenario 1 — Registro exitoso: cuenta + documento Firestore creados

1. Navegar a `/register`.
2. Ingresar email válido (ej. `test@example.com`), contraseña `123456` (6 chars), confirmar contraseña.
3. Enviar formulario.

**Resultado esperado**:
- Usuario redirigido a `/home`.
- En Emulator UI (Firestore): documento `usuarios/{uid}` creado con `rol: "usuario"`, `email`, `fechaAlta`.
- En Emulator UI (Auth): usuario creado con el mismo uid.

---

## Escenario 2 — Rol forzado a "usuario" (SC-002)

1. Completar registro exitoso (escenario 1).
2. En Emulator UI → Firestore → `usuarios/{uid}`: verificar campo `rol`.

**Resultado esperado**: Campo `rol` tiene exclusivamente el valor `"usuario"`. No hay forma de registrarse con `rol: "admin"` desde el formulario.

---

## Escenario 3 — Contraseña menor a 6 caracteres rechazada

1. Navegar a `/register`.
2. Ingresar contraseña `12345` (5 chars).

**Resultado esperado**: Mensaje de error visible antes de enviar el formulario. No se realiza ningún request a Firebase Auth.

---

## Escenario 4 — Email duplicado

1. Registrar un usuario con `test@example.com`.
2. Intentar registrar otro usuario con el mismo email.

**Resultado esperado**: Mensaje de error claro. No revela si la cuenta existe (no dice "ese email ya está registrado" de forma que confirme la existencia).

---

## Escenario 5 — Fallo de escritura Firestore post-Auth (simular)

1. En DevTools Console, antes de enviar el formulario, sobrescribir temporalmente `setDoc` para que lance un error.
2. Completar registro.

**Resultado esperado**:
- El sistema reintenta hasta 2 veces.
- Tras los reintentos fallidos, muestra un mensaje de error descriptivo indicando que debe reintentar el login.
- La cuenta de Auth fue creada (visible en Emulator Auth).
- El documento Firestore NO existe aún.

---

## Escenario 6 — Usuario autenticado redirigido fuera de /register

1. Iniciar sesión con una cuenta existente.
2. Navegar directamente a `/register`.

**Resultado esperado**: Redirección automática a `/home`.
