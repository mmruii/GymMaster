# Especificación: Panel de Administración

**Carpeta**: `008-admin-panel`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Clarified
**Fase**: 1 — Producto funcional
**Prioridad**: P4
**Depende de**: `003-auth-register`, `004-auth-login`, `005-rutinas`, `006-ejercicios`

## Resumen

Panel exclusivo para usuarios con rol "admin" que permite ver todos los usuarios
registrados y cambiar el rol de un usuario. Desde el listado de usuarios, el
admin puede navegar directamente a las rutinas de cualquier usuario (redirige a
la sección Rutinas con el usuario pre-seleccionado). El acceso está protegido
por el Custom Claim del token; las reglas del servicio de persistencia son la
fuente de verdad, no el frontend.

---

## Clarifications

### Session 2026-07-06

- Q: ¿El panel admin tiene su propia vista de rutinas o redirige a la sección Rutinas? → A: El panel muestra un botón "Ver rutinas" por usuario que redirige a la sección Rutinas con ese usuario pre-seleccionado en el selector. No hay vista de rutinas embebida en el panel.
- Q: ¿Cómo se actualiza el Custom Claim al cambiar el rol? → A: Cloud Function callable: el cliente admin la invoca explícitamente; la función verifica el Custom Claim del caller y actualiza el Custom Claim del usuario target vía Firebase Admin SDK. Sin trigger automático.
- Q: ¿La Cloud Function de cambio de rol actualiza solo el Custom Claim o también el campo `rol` del documento Firestore? → A: Ambos. La función actualiza el Custom Claim del token vía Firebase Admin SDK Y el campo `rol` del documento `usuarios/{uid}` en Firestore, para mantener consistencia entre la fuente de verdad de seguridad (token) y el dato visible en el listado del panel.

---

## User Scenarios & Testing

### User Story 1 — Listado de usuarios (Prioridad: P1)

Como **admin**, quiero ver el listado completo de usuarios registrados con su
email, rol y fecha de alta para tener visibilidad del estado de la plataforma.

**Test independiente**: Acceder al panel con cuenta admin y verificar que se
listan todos los usuarios registrados con sus datos correctos.

**Escenarios de aceptación**:

1. **Dado** que soy admin y accedo al panel de administración,
   **cuando** se carga el listado,
   **entonces** veo todos los usuarios registrados con: email, rol actual y
   fecha de alta.

2. **Dado** que soy un usuario con rol "usuario",
   **cuando** intento acceder al panel admin directamente por URL,
   **entonces** soy rechazado y redirigido a Home.

3. **Dado** que soy un usuario con rol "usuario" e intento acceder a los datos
   del panel manipulando el servicio de persistencia directamente,
   **cuando** ejecuto la operación de lectura,
   **entonces** las reglas del servicio deniegan el acceso
   (no depende del frontend).

---

### User Story 2 — Cambio de rol de un usuario (Prioridad: P2)

Como **admin**, quiero cambiar el rol de un usuario (usuario ↔ admin) para
gestionar los permisos de la plataforma.

**Test independiente**: Cambiar el rol de un usuario de "usuario" a "admin",
cerrar sesión, iniciar con la cuenta modificada y verificar que el Custom Claim
refleja el nuevo rol.

**Escenarios de aceptación**:

1. **Dado** que soy admin y veo el listado de usuarios,
   **cuando** cambio el rol de un usuario de "usuario" a "admin" (o viceversa),
   **entonces** el cambio se guarda y el listado refleja el nuevo rol.

2. **Dado** que el cambio de rol fue aplicado,
   **cuando** el usuario afectado cierra sesión e inicia nuevamente,
   **entonces** su token tiene el nuevo Custom Claim de rol y accede a las
   funcionalidades correspondientes.

3. **Dado** que soy admin,
   **cuando** intento cambiar mi propio rol,
   **entonces** el sistema impide la operación con un mensaje de error
   (para evitar quedar sin administradores).

4. **Dado** que solo un admin puede cambiar roles,
   **cuando** un usuario sin rol admin intenta modificar el campo rol en el
   servicio de persistencia directamente,
   **entonces** las reglas del servicio deniegan la operación.

---

### User Story 3 — Navegar a las rutinas de un usuario desde el panel (Prioridad: P3)

Como **admin**, quiero acceder rápidamente a las rutinas de un usuario específico
desde el panel para supervisar su contenido sin tener que ir manualmente a la
sección Rutinas y buscar al usuario.

**Test independiente**: Desde el panel admin, hacer clic en "Ver rutinas" de un
usuario y verificar que se redirige a la sección Rutinas con ese usuario
pre-seleccionado en el selector.

**Escenarios de aceptación**:

1. **Dado** que soy admin y estoy en el panel,
   **cuando** hago clic en "Ver rutinas" de un usuario del listado,
   **entonces** soy redirigido a la sección Rutinas con ese usuario
   pre-seleccionado en el selector y sus rutinas ya visibles.

2. **Dado** que soy admin y veo las rutinas de otro usuario desde la sección
   Rutinas,
   **cuando** inspecciono las operaciones permitidas,
   **entonces** tengo acceso de solo lectura y opción de eliminar la rutina
   completa; no puedo editar el nombre/descripción ni los ejercicios individuales
   (coherente con specs 005 y 006).

---

### Casos borde

- ¿Qué pasa si hay un único admin y se intenta cambiar su propio rol? → El
  sistema impide la operación para garantizar que siempre existe al menos un
  admin.
- ¿Qué pasa si el listado de usuarios es muy grande? → Se muestra paginado o
  con scroll; no se cargan todos a la vez si el volumen es elevado.
- ¿Qué pasa si un admin que está viendo el panel pierde el rol admin (por acción
  de otro admin)? → En su próximo refresco de token pierde acceso al panel y es
  redirigido a Home.

---

## Requirements

### Requisitos funcionales

- **FR-001**: El panel de administración DEBE ser accesible únicamente para
  usuarios cuyo token incluya el Custom Claim `role: "admin"`.
- **FR-002**: El acceso al panel DEBE estar protegido por las reglas del
  servicio de persistencia; un usuario sin rol admin no puede leer los datos
  del panel aunque manipule la URL.
- **FR-003**: El panel DEBE mostrar el listado de todos los usuarios registrados
  con: email, rol actual y fecha de alta.
- **FR-004**: Un admin DEBE poder cambiar el rol de cualquier otro usuario
  ("usuario" ↔ "admin").
- **FR-005**: Un admin NO DEBE poder cambiar su propio rol.
- **FR-006**: El cambio de rol DEBE persistirse actualizando **ambos**: el
  Custom Claim del token del usuario afectado (vía Firebase Admin SDK en la
  Cloud Function callable) Y el campo `rol` del documento `usuarios/{uid}`
  en Firestore, para mantener consistencia entre la fuente de verdad de
  seguridad y los datos del listado del panel.
- **FR-007**: Solo un admin existente DEBE poder modificar el campo rol de un
  usuario; las reglas del servicio de persistencia validan esta restricción.
- **FR-008**: El panel DEBE mostrar un botón o enlace "Ver rutinas" por cada
  usuario del listado. Al hacer clic, DEBE redirigir a la sección Rutinas con
  ese usuario pre-seleccionado en el selector. El panel no tiene vista de
  rutinas embebida propia.

---

## Success Criteria

- **SC-001**: El 100 % de los accesos al panel sin rol admin son denegados por
  las reglas del servicio de persistencia.
- **SC-002**: Ningún usuario puede cambiar su propio rol a través de la
  interfaz del panel.
- **SC-003**: El listado de usuarios carga en menos de 5 segundos.
- **SC-004**: Un cambio de rol se refleja en el token del usuario afectado en
  su próximo inicio de sesión.

---

## Assumptions

- El cambio de rol se aplica vía una **Cloud Function callable**: el cliente
  admin la invoca explícitamente; la función verifica el Custom Claim del
  caller y actualiza **ambos**: el Custom Claim del usuario target vía Firebase
  Admin SDK Y el campo `rol` del documento `usuarios/{uid}` en Firestore.
  Sin trigger automático al cambiar el campo `rol` en Firestore.
- No existe una pantalla de "eliminar usuario" en esta versión.
- El listado de usuarios se obtiene del servicio de persistencia
  (`usuarios/{uid}`), no del servicio de autenticación directamente.

---

## Constitution Constraints *(no negociables)*

- El acceso admin se valida por Custom Claim en el token; no se confía en el
  campo `rol` del documento de Firestore para tomar decisiones de seguridad.
- Las reglas de Firestore son la fuente de verdad: deny-by-default; acceso al
  panel explícitamente permitido solo para Custom Claim `role == "admin"`.
- Solo un admin existente puede modificar el campo `rol`; validado en reglas
  de Firestore (nunca en `create`, solo en `update` por admin).
- Sin backend propio; la actualización de Custom Claims se realiza mediante una
  **Cloud Function callable** dentro del ecosistema Firebase — no desde el cliente
  directamente ni mediante trigger automático de Firestore.
