<!--
SYNC IMPACT REPORT
==================
Version change: (none) → 1.0.0
Constitution status: Initial ratification (no prior version)

Modified principles: N/A (initial creation)

Added sections:
  - Core Principles (6 principles)
  - Seguridad
  - Calidad y Entregables
  - Fuera de Alcance
  - Governance

Removed sections: N/A

Templates requiring updates:
  - .specify/templates/plan-template.md  ✅ Constitution Check gates defined
  - .specify/templates/spec-template.md  ✅ Aligned with scope/requirements
  - .specify/templates/tasks-template.md ✅ Task types reflect principle-driven categories

Follow-up TODOs:
  - None. All fields resolved from user input.
-->

# GymMaster Constitution

## Core Principles

### I. Stack Tecnológico Obligatorio (NO NEGOCIABLE)
El proyecto MUST usar exclusivamente el stack definido:
- **Frontend**: React (sin otros frameworks de UI).
- **Backend**: Firebase, consumido directamente desde React vía el SDK oficial de Firebase.
  No se permite ningún backend propio (Node/Express u otro intermediario) salvo
  estricta y documentada necesidad técnica.
- **Autenticación**: Firebase Authentication con método email/password y
  Custom Claims para la gestión de roles.
- **Base de datos**: Firestore.
- **Despliegue**: Firebase Hosting.
- **CI/CD** (etapa avanzada): GitHub Actions, limitado a la rama principal,
  usando exclusivamente GitHub Secrets para credenciales.

Cualquier desviación del stack requiere enmienda constitucional explícita.

### II. Cero Hardcodeo de Credenciales (NO NEGOCIABLE)
Ninguna credencial, API key, configuración de Firebase ni secret MUST aparecer
directamente en el código fuente ni en ningún archivo versionado:
- Todo valor sensible va en variables de entorno (archivo `.env`, incluido en
  `.gitignore`).
- El archivo `.env.example` documenta todas las variables necesarias sin valores
  reales y MUST mantenerse actualizado.
- Para CI/CD, los secrets se gestionan exclusivamente mediante GitHub Secrets.
- Las revisiones de código MUST verificar la ausencia de credenciales hardcodeadas.

### III. Firebase como Única Fuente de Verdad de Autenticación (NO NEGOCIABLE)
- El sistema de autenticación es Firebase Authentication de forma exclusiva.
- El ID Token (JWT) emitido por Firebase:
  - MUST verificarse en cada operación sensible, directamente o vía reglas de Firestore.
  - MUST contener el rol del usuario mediante **Custom Claims**.
  - Se refresca automáticamente (comportamiento nativo de Firebase; no reimplementar).
- PROHIBIDO implementar cualquier sistema de JWT propio paralelo al de Firebase.
- Las contraseñas son gestionadas de forma segura por Firebase Authentication de
  forma nativa; el proyecto no almacena ni manipula contraseñas directamente.

### IV. Autorización por Mínimo Privilegio y Reglas de Firestore (NO NEGOCIABLE)
Las reglas de seguridad de Firestore son la fuente de verdad para el control de
permisos; el frontend solo implementa control de acceso a nivel de UX:
- Principio de mínimo privilegio: por defecto, **denegar todo**; permitir
  explícitamente solo lo estrictamente necesario.
- El registro de nuevos usuarios MUST forzar `rol: "usuario"` server-side/vía
  reglas; ningún usuario puede auto-asignarse el rol `admin`.
- Solo un usuario con rol `admin` existente puede modificar el rol de otro usuario.
- Las reglas de Firestore MUST incluir validación de datos:
  - `peso (kg) ≥ 0`
  - `repeticiones > 0`
  - `nombre` de ejercicio/rutina no vacío.
- Las reglas MUST versionarse en el archivo `firestore.rules` del repositorio.
- La lógica de permisos MUST ser consistente entre frontend (UX) y reglas de
  Firestore (seguridad real).

### V. Fases de Desarrollo Ordenadas (NO NEGOCIABLE)
El desarrollo MUST respetar el orden de fases establecido:
- **Fase 0 — Validación de deploy**: crear y desplegar una web mínima
  ("hola mundo" + conexión a Firebase) en Firebase Hosting antes de escribir
  cualquier lógica de negocio. El objetivo es validar toda la cadena de
  infraestructura (build, variables de entorno, permisos del proyecto Firebase,
  hosting).
- **Fase 1 — Producto funcional**: Login, Register, Home y ABM de Rutinas con
  control de permisos por rol. Solo puede iniciarse una vez Fase 0 esté
  desplegada y validada.
- **Fase avanzada — CI/CD**: GitHub Actions para build y deploy automático
  en cada push a `main`. Depende de Fase 1 completada.

No se avanza a la siguiente fase sin validar la anterior.

### VI. Estructura de Datos por UID y Ownership (NO NEGOCIABLE)
La estructura de datos en Firestore MUST organizarse de forma que el `uid` del
usuario propietario sea parte de la ruta del documento:
- Estructura canónica: `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}`
  (o equivalente jerárquico que permita derivar ownership del `uid` en las reglas).
- Esta estructura facilita validar en las reglas de Firestore que el usuario
  autenticado solo accede a sus propios datos.
- Cada usuario gestiona exclusivamente sus propias rutinas.
- El rol `admin` tiene acceso ampliado, definido explícitamente en las reglas.

## Seguridad

### Roles
El sistema MUST soportar al menos dos roles: `admin` y `usuario`.
Los roles se almacenan como Custom Claims en el JWT de Firebase y se reflejan en
el documento `usuarios/{uid}` de Firestore solo como referencia de lectura.

### Sesión y Tokens
- La expiración y el refresco del token son responsabilidad de Firebase (comportamiento
  nativo). No implementar lógica de refresco propia.
- El token MUST verificarse antes de cualquier operación de escritura sensible.

### Registro Público
El registro (`/register`) es accesible a cualquier visitante. El rol `usuario`
se asigna de forma forzada e inmutable en el momento del registro; el frontend
no transmite el rol al registrar.

### Validación de Datos
La validación MUST existir en dos capas independientes:
1. **Frontend**: para UX y retroalimentación inmediata al usuario.
2. **Reglas de Firestore**: como garantía de seguridad real (fuente de verdad).

## Calidad y Entregables

Los siguientes artefactos MUST existir en el repositorio antes de considerar
cada fase como completa:

| Artefacto | Fase requerida |
|---|---|
| Fase 0 desplegada y accesible en Firebase Hosting | Fase 0 |
| `.env.example` con todas las variables (sin valores reales) | Fase 0 |
| `firestore.rules` versionado en el repositorio | Fase 1 |
| Proyecto ejecutable localmente con emuladores de Firebase (Auth + Firestore) | Fase 1 |
| `README.md` con instalación, configuración de Firebase y comando de deploy | Fase 1 |
| Workflow de GitHub Actions en `.github/workflows/` | Fase avanzada |

El workflow de GitHub Actions MUST estar limitado a la rama `main` y usar
exclusivamente GitHub Secrets para cualquier credencial o configuración sensible.

## Fuera de Alcance

Los siguientes ítems están explícitamente fuera del alcance de este proyecto
y no MUST implementarse sin una enmienda constitucional:
- Pasarelas de pago.
- Notificaciones push.
- Reportes avanzados o analítica.
- Aplicaciones móviles nativas (iOS/Android).
- Sistema de JWT propio paralelo al de Firebase.
- Backend propio (Node/Express u otro) salvo estricta necesidad documentada.

## Governance

Esta constitución es la fuente de verdad para todas las decisiones de diseño,
seguridad y arquitectura del proyecto GymMaster. Cualquier práctica, decisión
de código o especificación que contradiga esta constitución MUST resolverse
a favor de la constitución o mediante una enmienda formal.

**Procedimiento de enmienda**:
1. Crear una propuesta documentada describiendo el principio a modificar,
   la justificación y el impacto en artefactos existentes.
2. Incrementar la versión según semver:
   - MAJOR: eliminación o redefinición incompatible de un principio.
   - MINOR: nuevo principio o sección añadida.
   - PATCH: clarificaciones, redacción, correcciones no semánticas.
3. Actualizar este archivo y todos los artefactos afectados en el mismo commit.
4. Commit con mensaje: `docs: amend constitution to vX.Y.Z (<razón>)`.

**Revisión de cumplimiento**:
- Cada PR MUST verificar que los cambios propuestos no violan ningún principio
  de esta constitución.
- Las reglas de Firestore MUST revisarse en cada PR que modifique colecciones
  o lógica de negocio.

**Version**: 1.0.0 | **Ratified**: 2026-07-06 | **Last Amended**: 2026-07-06
