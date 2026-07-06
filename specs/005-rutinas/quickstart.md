# Quickstart: ABM de Rutinas

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Specs 003 y 004 implementadas.
- Firebase Emulator Suite corriendo: `firebase emulators:start --only auth,firestore,functions`
- Proyecto corriendo localmente: `npm run dev`
- Al menos dos cuentas de usuario y una cuenta de admin en el emulador.

---

## Escenario 1 — Crear una rutina

1. Iniciar sesión con cuenta de usuario regular.
2. Navegar a `/rutinas`.
3. Crear una rutina con nombre "Rutina A" y descripción opcional.

**Resultado esperado**:
- Rutina aparece en el listado.
- En Emulator Firestore: documento `usuarios/{uid}/rutinas/{rutinaId}` con `nombre`, `fechaCreacion`, `fechaModificacion`, `uid`.

---

## Escenario 2 — Listado solo muestra rutinas propias (SC-002)

1. Con dos cuentas distintas (usuario A y usuario B), crear rutinas en cada una.
2. Iniciar sesión con usuario A.

**Resultado esperado**: Solo se muestran las rutinas de usuario A. Las de usuario B no aparecen.

---

## Escenario 3 — Editar nombre de rutina

1. Con una rutina creada, editar su nombre.
2. Guardar.

**Resultado esperado**: Nombre actualizado en el listado. `fechaModificacion` actualizado en Firestore.

---

## Escenario 4 — Eliminar rutina elimina ejercicios en cascada

1. Crear una rutina con al menos 2 ejercicios (spec 006 debe estar implementada).
2. Eliminar la rutina (confirmar el diálogo).

**Resultado esperado**:
- Rutina desaparece del listado.
- En Emulator Firestore: el documento de la rutina no existe. La subcolección `ejercicios` tampoco existe (Cloud Function ejecutó la cascada).

---

## Escenario 5 — Admin ve selector de usuario directamente

1. Iniciar sesión con cuenta admin.
2. Navegar a `/rutinas`.

**Resultado esperado**: Se muestra directamente el selector de usuario (sin listado propio). No hay rutinas propias del admin.

---

## Escenario 6 — Admin puede leer pero no editar rutinas ajenas

1. Con cuenta admin, seleccionar un usuario en el selector.
2. Ver las rutinas de ese usuario.

**Resultado esperado**: Las rutinas son visibles en modo lectura. No hay opción de editar nombre/descripción. Sí hay opción de eliminar la rutina completa.

---

## Escenario 7 — Validación: nombre vacío rechazado

1. Intentar crear o editar una rutina con nombre vacío o solo espacios.

**Resultado esperado**: El sistema rechaza el guardado con mensaje de error. No se realiza escritura en Firestore.
