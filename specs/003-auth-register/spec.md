# Especificación: Registro de usuarios

**Carpeta**: `003-auth-register`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 1 — Producto funcional
**Prioridad**: P1
**Depende de**: `002-fase0-deploy` (Fase 0 validada)

## Resumen

Pantalla de registro público que permite a cualquier visitante crear una cuenta
con email y contraseña. El sistema asigna el rol "usuario" de forma forzada e
inmutable en el momento del alta, sin posibilidad de que el cliente lo modifique.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Quién crea el documento `usuarios/{uid}` en Firestore al registrarse? → A: El cliente lo escribe directamente en Firestore justo después de crear la cuenta de Auth, en la misma secuencia de registro (sin Cloud Function intermedia).
- Q: ¿Qué ocurre si la cuenta de Auth se crea pero la escritura del documento Firestore falla? → A: El sistema reintenta la escritura automáticamente (1-2 intentos); si sigue fallando, muestra un error descriptivo y pide al usuario que reintente el login para completar el alta.
- Q: ¿Cuál es el mínimo de caracteres requerido para la contraseña? → A: 6 caracteres (mínimo estándar de Firebase Authentication).

---

## User Scenarios & Testing

### User Story 1 — Registro exitoso (Prioridad: P1)

Como **visitante sin cuenta**, quiero registrarme con email y contraseña
para poder acceder a la aplicación y gestionar mis rutinas.

**Por qué esta prioridad**: Es la puerta de entrada al producto. Sin usuarios
registrados no hay ninguna funcionalidad útil.

**Test independiente**: Completar el formulario con datos válidos y verificar
que se crea la cuenta, el rol asignado es "usuario" y el usuario queda
logueado y redirigido a Home.

**Escenarios de aceptación**:

1. **Dado** que soy un visitante no autenticado,
   **cuando** accedo a la pantalla de registro,
   **entonces** puedo verla sin ninguna restricción.

2. **Dado** que completo el formulario con email válido, contraseña con al menos
   6 caracteres y confirmación coincidente,
   **cuando** envío el formulario,
   **entonces** el sistema: (1) crea la cuenta en el servicio de autenticación,
   (2) escribe el documento `usuarios/{uid}` en Firestore con email, rol "usuario"
   y fechaAlta, (3) me deja logueado automáticamente y me redirige a Home.
   Las tres acciones ocurren en secuencia desde el cliente; ninguna Cloud Function
   intermedia es responsable de la creación del documento.

3. **Dado** que se crea mi cuenta,
   **cuando** inspecciono mi documento de usuario en el sistema de persistencia,
   **entonces** el campo rol tiene exclusivamente el valor "usuario",
   independientemente de cualquier dato enviado desde el formulario.

4. **Dado** que ya estoy autenticado,
   **cuando** intento acceder a la pantalla de registro,
   **entonces** soy redirigido automáticamente a Home.

---

### User Story 2 — Validaciones y errores de registro (Prioridad: P1)

Como **visitante**, quiero recibir mensajes de error claros cuando mis datos
son inválidos, para poder corregirlos sin perder los datos ya ingresados.

**Test independiente**: Intentar registrarse con cada tipo de dato inválido
por separado y verificar que se muestra el error correspondiente sin procesar
el alta.

**Escenarios de aceptación**:

1. **Dado** que intento registrarme,
   **cuando** ingreso un email con formato inválido,
   **entonces** veo un mensaje de error de formato antes de enviar el formulario.

2. **Dado** que intento registrarme,
   **cuando** ingreso una contraseña con menos de 6 caracteres,
   **entonces** veo el error de longitud antes de enviar.

3. **Dado** que intento registrarme,
   **cuando** la contraseña y la confirmación no coinciden,
   **entonces** veo el error de coincidencia antes de enviar.

4. **Dado** que intento registrarme,
   **cuando** el email ingresado ya está registrado en el sistema,
   **entonces** veo un mensaje de error claro (el formulario no procesa el alta,
   pero no revela información adicional de la cuenta existente).

5. **Dado** que ocurre un error de red o del servicio de autenticación,
   **cuando** envío el formulario,
   **entonces** veo un mensaje de error genérico y el formulario permanece
   disponible para reintentar.

---

### Casos borde

- ¿Qué pasa si el usuario cierra la ventana en medio del registro parcial?
  → No queda ningún dato incompleto guardado en el sistema.
- ¿Qué pasa si se envían campos adicionales en la llamada al servicio de
  autenticación (ej. campo `rol: "admin"`)?
  → Las reglas del servicio de persistencia ignoran el valor enviado y fuerzan
  `rol: "usuario"` en el documento creado.
- ¿Qué pasa si la cuenta de Auth se crea exitosamente pero la escritura del
  documento Firestore falla (error de red, timeout, reglas)?
  → El sistema reintenta la escritura automáticamente hasta 2 veces. Si todos
  los intentos fallan, muestra un mensaje de error descriptivo e indica al
  usuario que reintente el login; al volver a iniciar sesión, la app detecta
  la ausencia del documento y reintenta la escritura antes de redirigir a Home.

---

## Requirements

### Requisitos funcionales

- **FR-001**: La pantalla de registro DEBE ser accesible para cualquier visitante
  no autenticado, sin redirección ni restricción.
- **FR-002**: El formulario DEBE incluir los campos: email, contraseña y confirmar
  contraseña.
- **FR-003**: El sistema DEBE validar en el frontend: formato de email válido,
  contraseña con mínimo de 6 caracteres, coincidencia de contraseña y
  confirmación.
- **FR-004**: Al registrarse exitosamente, el cliente DEBE: (1) crear la cuenta
  en el servicio de autenticación, y (2) escribir inmediatamente el documento
  `usuarios/{uid}` en Firestore con email, rol forzado a "usuario" y fechaAlta
  (timestamp de servidor). Ambas operaciones ocurren en secuencia desde el
  cliente, sin Cloud Function intermedia.
- **FR-009**: Si la escritura del documento Firestore falla tras la creación
  exitosa de la cuenta de Auth, el sistema DEBE reintentar automáticamente hasta
  2 veces. Si todos los intentos fallan, DEBE mostrar un mensaje de error
  descriptivo e indicar al usuario que reintente el login para completar el alta.
  Al reintentarse el login con una cuenta sin documento Firestore, la app DEBE
  detectar la ausencia y completar la escritura antes de redirigir a Home.
- **FR-005**: El campo rol DEBE forzarse a "usuario" en las reglas del servicio
  de persistencia, con independencia del valor enviado desde el cliente.
- **FR-006**: Tras el registro exitoso, el usuario DEBE quedar logueado
  automáticamente y ser redirigido a Home.
- **FR-007**: Un usuario ya autenticado que accede a la pantalla de registro
  DEBE ser redirigido a Home.
- **FR-008**: El formulario DEBE mostrar mensajes de error específicos para:
  email ya registrado, contraseña débil, error de red/servicio.

### Entidades clave

- **Usuario**: email (obligatorio), rol (forzado a "usuario"), fechaAlta
  (timestamp de servidor). El identificador único es asignado por el servicio
  de autenticación.

---

## Success Criteria

- **SC-001**: Un visitante puede completar el registro en menos de 2 minutos
  desde que abre la pantalla por primera vez.
- **SC-002**: El 100 % de los registros crean el documento de usuario con
  `rol: "usuario"`; no existe ningún registro con `rol: "admin"` creado desde
  el formulario.
- **SC-003**: Los errores de validación se muestran antes de enviar el formulario
  (sin necesidad de round-trip al servidor para errores de formato).

---

## Assumptions

- La contraseña mínima requerida es de 6 caracteres (estándar del proveedor
  de autenticación).
- No se requiere verificación de email al registrarse; el alta es inmediata.
- El formulario de registro es independiente del de login (pantallas separadas).
- El campo "nombre" del usuario no es requerido en el registro inicial; basta
  con el email.

---

## Constitution Constraints *(no negociables)*

- Autenticación exclusivamente vía Firebase Authentication (email/password).
- El rol se asigna y valida en las reglas de Firestore (deny-by-default);
  el frontend no es la fuente de verdad de seguridad.
- Ningún usuario puede auto-asignarse rol "admin" en ningún escenario.
- Credenciales de configuración en variables de entorno; sin hardcodeo.
