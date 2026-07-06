# Data Model: Registro de usuarios

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

### `usuarios/{uid}` — Documento de usuario

| Campo      | Tipo      | Requerido | Valor inicial  | Descripción                                 |
|------------|-----------|-----------|----------------|---------------------------------------------|
| email      | string    | sí        | del token Auth | Email del usuario registrado                |
| rol        | string    | sí        | `"usuario"`    | Rol forzado por reglas Firestore. Solo `"usuario"` o `"admin"` |
| fechaAlta  | timestamp | sí        | `serverTimestamp()` | Timestamp de servidor del momento del registro |

**Path**: `usuarios/{uid}` donde `uid` = `user.uid` de Firebase Authentication.
**Creado por**: El cliente directamente con `setDoc`, en secuencia inmediata tras `createUserWithEmailAndPassword`.
**Campos permitidos en `create`**: Solo `email`, `rol` y `fechaAlta`. La regla Firestore usa `request.resource.data.keys().hasOnly(["email","rol","fechaAlta"])`.

---

## Relaciones

```
Firebase Authentication (user.uid)
        │
        └── usuarios/{uid}          ← este documento
                └── rutinas/...     ← spec 005
```

---

## Reglas Firestore (acumulativas — reemplaza las de Fase 0)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Documento de prueba Fase 0 (mantenido)
    match /test/{document} {
      allow read: if true;
      allow write: if false;
    }

    // Usuarios
    match /usuarios/{userId} {
      // El usuario solo puede crear su propio documento
      // rol forzado a "usuario"; solo campos permitidos
      allow create: if request.auth != null
                    && request.auth.uid == userId
                    && request.resource.data.rol == "usuario"
                    && request.resource.data.keys().hasOnly(["email","rol","fechaAlta"]);

      // El usuario puede leer su propio documento
      allow read: if request.auth != null && request.auth.uid == userId;

      // Update y delete: bloqueados en esta spec (se amplían en specs 004 y 008)
      allow update, delete: if false;
    }

    // Todo lo demás: denegado
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

---

## Transiciones de estado

```
[Formulario enviado]
        │
        ▼
createUserWithEmailAndPassword()   ← Firebase Auth
        │ éxito
        ▼
setDoc(usuarios/{uid}, { email, rol: "usuario", fechaAlta })
        │ éxito                 │ fallo (hasta 2 reintentos)
        ▼                       ▼
  login automático          mostrar error → reparar en próximo login (spec 004)
  redirect a Home
```
