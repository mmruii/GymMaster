# Data Model: ABM de Ejercicios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` — Documento de ejercicio

| Campo         | Tipo      | Requerido | Restricciones                                      |
|---------------|-----------|-----------|----------------------------------------------------|
| nombre        | string    | sí        | No vacío, no solo espacios                         |
| peso          | number    | sí        | Float ≥ 0 (acepta decimales, ej. 12.5)             |
| repeticiones  | int       | sí        | Entero > 0                                         |
| series        | int       | no        | Entero > 0 si se provee                            |
| orden         | int       | no        | Entero positivo si se provee; null si omitido      |
| fechaCreacion | timestamp | sí        | Timestamp de servidor. Inmutable. Usado para desempate de `orden` |

**Path**: `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` donde `ejercicioId` es generado por Firestore.
**Creado por**: El cliente con `addDoc` en un `writeBatch` junto con la actualización de `fechaModificacion` de la rutina padre.

---

## Ordenamiento del listado de ejercicios

Dado que `orden` es opcional y Firestore no permite orderBy mixto null/non-null eficientemente, el ordenamiento se realiza **en el cliente**:

1. Ejercicios con `orden != null` → ordenados por `orden` asc
2. Ejercicios con `orden == null` → ordenados por `fechaCreacion` asc
3. Desempate cuando dos ejercicios tienen el mismo `orden` → por `fechaCreacion` asc

---

## Relaciones

```
usuarios/{uid}/rutinas/{rutinaId}
        └── ejercicios/{ejercicioId}    ← este documento
```

---

## Transiciones de estado

```
[Crear ejercicio]    writeBatch:
                       addDoc(ejercicios, { nombre, peso, repeticiones, series?, orden?, fechaCreacion })
                       updateDoc(rutina, { fechaModificacion: serverTimestamp() })

[Editar ejercicio]   writeBatch:
                       updateDoc(ejercicio, { campos modificados })
                       updateDoc(rutina, { fechaModificacion: serverTimestamp() })

[Eliminar ejercicio] writeBatch:
                       deleteDoc(ejercicio)
                       updateDoc(rutina, { fechaModificacion: serverTimestamp() })

[Eliminar rutina]    deleteDoc(rutina) → Cloud Function cascade (spec 005)
```

---

## Reglas Firestore (acumulativas — añade a spec 005)

```
match /usuarios/{userId}/rutinas/{rutinaId}/ejercicios/{ejercicioId} {

  // Crear y editar: solo el propietario; validaciones de negocio
  allow create, update: if request.auth != null
                        && request.auth.uid == userId
                        && request.resource.data.nombre.trim() != ""
                        && request.resource.data.peso is number
                        && request.resource.data.peso >= 0
                        && request.resource.data.repeticiones is int
                        && request.resource.data.repeticiones > 0;

  // Leer: propietario o admin
  allow read: if request.auth != null
              && (request.auth.uid == userId
                  || request.auth.token.role == "admin");

  // Eliminar: solo el propietario (admin solo elimina vía eliminar la rutina completa)
  allow delete: if request.auth != null
                && request.auth.uid == userId;
}
```
