# Quickstart: ABM de Ejercicios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Prerequisitos

- Spec 005 (Rutinas) implementada.
- Firebase Emulator Suite corriendo: `firebase emulators:start --only auth,firestore,functions`
- Proyecto corriendo localmente: `npm run dev`
- Al menos una rutina creada con un usuario regular.

---

## Escenario 1 — Agregar ejercicio completo

1. Iniciar sesión con usuario regular. Navegar al detalle de una rutina.
2. Agregar ejercicio: nombre "Press banca", peso 80.5, repeticiones 10, series 3, orden 1.
3. Guardar.

**Resultado esperado**:
- Ejercicio aparece en la lista de la rutina.
- En Emulator Firestore: documento `ejercicios/{id}` con todos los campos.
- `fechaModificacion` de la rutina padre actualizada (diferente a la anterior).

---

## Escenario 2 — Agregar ejercicio sin campos opcionales

1. Agregar ejercicio: solo nombre "Sentadilla", peso 0, repeticiones 12.
2. Guardar.

**Resultado esperado**: Ejercicio creado. Campos `series` y `orden` ausentes en el documento Firestore. `peso: 0` es válido.

---

## Escenario 3 — Validaciones rechazadas

| Caso | Input | Resultado esperado |
|------|-------|--------------------|
| Nombre vacío | nombre `""` | Error antes de enviar |
| Peso negativo | peso `-1` | Error antes de enviar |
| Repeticiones = 0 | repeticiones `0` | Error antes de enviar |
| Repeticiones negativas | repeticiones `-5` | Error antes de enviar |

---

## Escenario 4 — Editar peso de un ejercicio

1. Editar el peso de un ejercicio existente: cambiar de 80.5 a 85.
2. Guardar.

**Resultado esperado**: Peso actualizado en Firestore. `fechaModificacion` de la rutina padre actualizada.

---

## Escenario 5 — Eliminar un ejercicio no borra la rutina

1. Con una rutina con 3 ejercicios, eliminar uno (confirmar diálogo).

**Resultado esperado**: El ejercicio desaparece. La rutina y los otros 2 ejercicios permanecen. `fechaModificacion` de la rutina actualizada.

---

## Escenario 6 — Ordenamiento con campo `orden`

1. Crear 3 ejercicios: A (orden: 3), B (orden: 1), C (sin orden).
2. Ver el listado.

**Resultado esperado**: Orden de visualización: B (orden 1), A (orden 3), C (al final por fechaCreacion).

---

## Escenario 7 — Admin solo puede leer ejercicios ajenos

1. Iniciar sesión con cuenta admin. Navegar a `/rutinas`, seleccionar un usuario.
2. Ver las rutinas del usuario. Entrar al detalle de una rutina.

**Resultado esperado**: Los ejercicios son visibles. No hay botones de agregar, editar ni eliminar ejercicios individuales.
