# Data Model: Login y gestión de sesión

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-07-06

---

## Entidades

No se crean entidades nuevas en esta spec. Se utiliza `usuarios/{uid}` definido en spec 003.

### Ampliación de reglas para `usuarios/{uid}`

Esta spec añade la regla de reparación: si el documento no existe en el momento del login,
el cliente lo crea con los mismos campos que en el registro (spec 003).

---

## Sesión y token

| Concepto           | Valor                                                                |
|--------------------|----------------------------------------------------------------------|
| Persistencia       | `browserLocalPersistence` — sobrevive al cierre del navegador       |
| Custom Claim `role`| `"usuario"` o `"admin"` — fuente de verdad para control de acceso  |
| Expiración token   | ~1 hora (refresco automático por Firebase SDK)                      |
| Almacenamiento     | `localStorage` (gestionado por Firebase SDK; no manipular manualmente) |

---

## Rutas protegidas

| Ruta       | Requiere sesión | Requiere rol admin |
|------------|-----------------|-------------------|
| `/home`    | sí              | no                |
| `/rutinas` | sí              | no                |
| `/admin`   | sí              | sí                |
| `/login`   | no (redirect a Home si autenticado) | — |
| `/register`| no (redirect a Home si autenticado) | — |

---

## Flujo de route guard

```
Visitante accede a ruta protegida
        │
        ▼
¿Sesión activa?
   │ no → guardar location.state.from → redirect /login
   │ sí
        ▼
¿Ruta requiere admin?
   │ no → renderizar página
   │ sí
        ▼
¿Custom Claim role == "admin"?
   │ no → redirect /home
   │ sí → renderizar página
```

---

## Flujo de reparación de documento Firestore en login

```
signInWithEmailAndPassword() éxito
        │
        ▼
getDoc(usuarios/{uid})
        │ existe → redirect a destino original (o /home)
        │ no existe
        ▼
setDoc(usuarios/{uid}, { email, rol: "usuario", fechaAlta })
        │ éxito → redirect a destino original (o /home)
        │ fallo → mostrar error; usuario permanece en /login
```

---

## Reglas Firestore (acumulativas — amplía spec 003)

```
// Usuarios — ampliar regla de spec 003 con repair flow
match /usuarios/{userId} {
  allow create: if request.auth != null
                && request.auth.uid == userId
                && request.resource.data.rol == "usuario"
                && request.resource.data.keys().hasOnly(["email","rol","fechaAlta"]);

  // El propio usuario puede leer su documento
  // El admin puede leer cualquier documento (para panel spec 008)
  allow read: if request.auth != null
              && (request.auth.uid == userId
                  || request.auth.token.role == "admin");

  allow update, delete: if false;  // ampliado en spec 008
}
```
