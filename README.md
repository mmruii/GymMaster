# GymMaster

Aplicación web para gestión de un gimnasio. Permite a los usuarios registrarse,
iniciar sesión y gestionar sus propias rutinas de entrenamiento, con control de
permisos por rol.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React |
| Autenticación | Firebase Authentication (email/password + Custom Claims) |
| Base de datos | Firestore |
| Despliegue | Firebase Hosting |
| CI/CD | GitHub Actions (etapa avanzada) |

## Fases

- **Fase 0** — Deploy mínimo de validación ("hola mundo" + conexión Firebase)
- **Fase 1** — Producto funcional: Login, Register, Home, ABM de Rutinas
- **Fase avanzada** — CI/CD con GitHub Actions

## Instalación local

```bash
# 1. Clonar el repositorio
git clone https://github.com/mmruii/GymMaster.git
cd GymMaster

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con los valores reales del proyecto Firebase

# 4. Iniciar emuladores de Firebase (Auth + Firestore)
npx firebase emulators:start

# 5. Iniciar la app en modo desarrollo
npm run dev
```

## Configuración de Firebase

1. Crear un proyecto en [Firebase Console](https://console.firebase.google.com/).
2. Habilitar **Authentication** (método: Email/Password).
3. Crear una base de datos **Firestore** en modo producción.
4. Registrar una app web y copiar la configuración en `.env` (ver `.env.example`).
5. Instalar Firebase CLI: `npm install -g firebase-tools`
6. Iniciar sesión: `firebase login`

## Deploy

```bash
# Build de producción
npm run build

# Deploy a Firebase Hosting
npx firebase deploy --only hosting
```

## Variables de entorno

Ver `.env.example` para la lista completa de variables requeridas.
**Nunca** subir el archivo `.env` al repositorio.

## Seguridad

Las reglas de control de acceso se encuentran en `firestore.rules`.
Cada usuario accede exclusivamente a sus propios datos (`usuarios/{uid}/...`).
El rol de cada usuario se gestiona mediante Custom Claims de Firebase.

## Licencia

MIT