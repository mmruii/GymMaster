# Contract: Cloud Function — Eliminación en cascada de ejercicios

**Feature**: [spec.md](../spec.md) | **Data model**: [../data-model.md](../data-model.md) | **Date**: 2026-07-06

## Función: `deleteEjerciciosOnRutinaDelete`

**Tipo**: `onDocumentDeleted` trigger
**Trigger path**: `usuarios/{uid}/rutinas/{rutinaId}`
**Runtime**: Node.js 20

## Comportamiento contractual

| Condición | Comportamiento |
|-----------|----------------|
| Rutina eliminada con ejercicios | Lee todos los docs de `ejercicios/` y los elimina en batches de 500 |
| Rutina eliminada sin ejercicios | No realiza ninguna operación adicional |
| Error en batch | Reintenta (política de reintentos de Cloud Functions) |

## Garantías

- Los ejercicios huérfanos no quedan en Firestore tras la eliminación de la rutina padre.
- La función usa Firebase Admin SDK: bypasea las security rules de Firestore.
- No bloquea la eliminación de la rutina (asincrónico); la UI puede confirmar la eliminación antes de que la función complete.

## Sin entrada ni salida de cliente

Esta función no es callable. El cliente solo borra el documento de la rutina; la cascada ocurre en segundo plano.
