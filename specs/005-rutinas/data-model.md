# Data Model: ABM de Rutinas

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `usuarios/{uid}/rutinas/{rutinaId}` — Documento de rutina

| Campo             | Tipo      | Requerido | Descripción                                              |
|-------------------|-----------|-----------|----------------------------------------------------------|
| nombre            | string    | sí        | Nombre de la rutina. No vacío, no solo espacios.         |
| descripcion       | string    | no        | Descripción libre opcional.                              |
| fechaCreacion     | timestamp | sí        | Timestamp de servidor. Inmutable tras la creación.       |
| fechaModificacion | timestamp | sí        | Timestamp de servidor. Se actualiza en cualquier cambio a la rutina o sus ejercicios. |
| uid               | string    | sí        | UID del propietario. Debe coincidir con el uid del path. |

**Path**: `usuarios/{uid}/rutinas/{rutinaId}` donde `rutinaId` es generado por Firestore (`addDoc`).
**Creado por**: El cliente con `addDoc` tras autenticarse.
**Listado**: Query `orderBy("fechaCreacion", "desc")`.

---

## Relaciones

```
usuarios/{uid}
    └── rutinas/{rutinaId}          ← este documento
            └── ejercicios/...      ← spec 006
```

---

## Transiciones de estado

```
[Crear rutina]          addDoc → { nombre, descripcion?, fechaCreacion, fechaModificacion, uid }
[Editar nombre/desc]    updateDoc → { nombre?, descripcion?, fechaModificacion: serverTimestamp() }
[Editar ejercicio]      batch: updateDoc(ejercicio) + updateDoc(rutina, { fechaModificacion })
[Eliminar rutina]       deleteDoc(rutina) → Cloud Function cascade: deleteDoc(ejercicios/*)
```

---

## Reglas Firestore (acumulativas — añade a specs 003/004)

```
match /usuarios/{userId}/rutinas/{rutinaId} {

  // Crear: solo el propietario autenticado; nombre obligatorio y no vacío
  allow create: if request.auth != null
                && request.auth.uid == userId
                && request.resource.data.nombre.trim() != ""
                && request.resource.data.uid == request.auth.uid;

  // Leer: propietario o admin
  allow read: if request.auth != null
              && (request.auth.uid == userId
                  || request.auth.token.role == "admin");

  // Editar nombre/descripción: solo el propietario; nombre no vacío si se modifica
  allow update: if request.auth != null
                && request.auth.uid == userId
                && (request.resource.data.nombre == null
                    || request.resource.data.nombre.trim() != "");

  // Eliminar: propietario o admin
  allow delete: if request.auth != null
                && (request.auth.uid == userId
                    || request.auth.token.role == "admin");
}
```

---

## Cloud Function: eliminación en cascada

**Trigger**: `onDocumentDeleted("usuarios/{uid}/rutinas/{rutinaId}")`
**Acción**: Lee todos los documentos de `usuarios/{uid}/rutinas/{rutinaId}/ejercicios` y los elimina en batches de 500.
**Nota**: La Cloud Function usa el Admin SDK, que bypasea las security rules.
