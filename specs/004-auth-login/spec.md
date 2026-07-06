# Especificación: Login y gestión de sesión

**Carpeta**: `004-auth-login`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 1 — Producto funcional
**Prioridad**: P1
**Depende de**: `002-fase0-deploy`, `003-auth-register`

## Resumen

Pantalla de inicio de sesión con email y contraseña, recuperación de contraseña
por email y cierre de sesión disponible desde cualquier sección autenticada.
Incluye la protección de rutas: redirige usuarios no autenticados a Login y
usuarios ya autenticados fuera de Login/Register.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Qué hace el flujo de login si la cuenta de Auth existe pero el documento `usuarios/{uid}` de Firestore falta? → A: En cada login exitoso la app verifica si el documento existe; si no existe, lo crea con los datos del token antes de redirigir a Home.
- Q: Tras el login exitoso, ¿el usuario va siempre a Home o al destino original que intentaba acceder? → A: Va a la ruta que intentaba acceder originalmente; si no había destino previo (ej. abrió Login directamente), va a Home.
- Q: ¿La sesión persiste cuando el usuario cierra el navegador o el dispositivo? → A: Sí. La sesión persiste aunque se cierre el navegador o el dispositivo (persistencia LOCAL de Firebase Authentication). La sesión solo termina por cierre de sesión explícito (logout) o inactividad gestionada por el proveedor.

---

## User Scenarios & Testing

### User Story 1 — Inicio de sesión exitoso (Prioridad: P1)

Como **usuario registrado**, quiero iniciar sesión con mi email y contraseña
para acceder a mis rutinas.

**Test independiente**: Iniciar sesión con credenciales válidas y verificar
que se accede a Home con la sesión activa.

**Escenarios de aceptación**:

1. **Dado** que soy un usuario registrado no autenticado,
   **cuando** ingreso mis credenciales correctas y envío el formulario,
   **entonces** la app verifica la existencia del documento `usuarios/{uid}`
   en Firestore; si existe, redirige a Home; si no existe, lo crea primero
   con los datos del token y luego redirige al destino original que intentaba
   acceder (o a Home si no había destino previo).

2. **Dado** que ya estoy autenticado,
   **cuando** intento acceder a la pantalla de login,
   **entonces** soy redirigido automáticamente a Home.

3. **Dado** que ya estoy autenticado,
   **cuando** intento acceder a la pantalla de registro,
   **entonces** soy redirigido automáticamente a Home.

---

### User Story 2 — Errores de inicio de sesión (Prioridad: P1)

Como **usuario**, quiero recibir mensajes de error claros cuando mis credenciales
son inválidas, para saber qué corregir sin comprometer la seguridad.

**Test independiente**: Intentar iniciar sesión con credenciales incorrectas y
con email de formato inválido; verificar que el mensaje de error es apropiado
en cada caso.

**Escenarios de aceptación**:

1. **Dado** que intento iniciar sesión,
   **cuando** ingreso credenciales incorrectas (email no registrado o contraseña
   incorrecta),
   **entonces** veo un mensaje de error genérico que no revela si el email existe
   o no en el sistema.

2. **Dado** que intento iniciar sesión,
   **cuando** ingreso un email con formato inválido,
   **entonces** veo el error de formato antes de enviar el formulario.

3. **Dado** que ocurre un error de red o del servicio de autenticación,
   **cuando** envío el formulario,
   **entonces** veo un mensaje de error genérico y el formulario permanece
   disponible para reintentar.

---

### User Story 3 — Recuperación de contraseña (Prioridad: P2)

Como **usuario registrado que olvidó su contraseña**, quiero solicitar un
restablecimiento por email para recuperar el acceso a mi cuenta.

**Test independiente**: Solicitar recuperación con un email registrado y
verificar que se muestra la confirmación de envío (sin acceso al email real
en el test).

**Escenarios de aceptación**:

1. **Dado** que estoy en la pantalla de login,
   **cuando** hago clic en "Olvidé mi contraseña" e ingreso mi email,
   **entonces** veo una confirmación de que el correo fue enviado (sin revelar
   si el email existe o no en el sistema).

2. **Dado** que ingreso un email con formato inválido en el formulario de
   recuperación,
   **cuando** intento enviarlo,
   **entonces** veo el error de formato antes del envío.

---

### User Story 4 — Cierre de sesión (Prioridad: P1)

Como **usuario autenticado**, quiero poder cerrar sesión desde cualquier
pantalla para dejar mi cuenta segura en dispositivos compartidos.

**Test independiente**: Cerrar sesión desde Home y desde la sección Rutinas;
verificar que en ambos casos la sesión termina y se redirige a Login.

**Escenarios de aceptación**:

1. **Dado** que estoy autenticado en cualquier sección,
   **cuando** hago clic en "Cerrar sesión",
   **entonces** mi sesión termina y soy redirigido a Login.

2. **Dado** que cerré sesión,
   **cuando** intento acceder a Home o Rutinas directamente por URL,
   **entonces** soy redirigido a Login.

---

### User Story 5 — Protección de rutas (Prioridad: P1)

Como **sistema**, debo garantizar que las rutas protegidas sean inaccesibles
para usuarios no autenticados, independientemente de cómo intenten acceder.

**Test independiente**: Sin sesión activa, intentar navegar directamente a
`/home`, `/rutinas` y `/admin`; verificar que todos redirigen a Login.

**Escenarios de aceptación**:

1. **Dado** que no hay sesión activa,
   **cuando** un visitante intenta acceder a Home, Rutinas o al panel admin
   directamente por URL,
   **entonces** es redirigido a Login.

2. **Dado** que el visitante es redirigido a Login porque intentaba acceder
   a una ruta protegida,
   **cuando** inicia sesión exitosamente,
   **entonces** es llevado directamente a la ruta que intentaba acceder
   originalmente (no a Home).

---

### Casos borde

- ¿Qué pasa si el token de sesión expira mientras el usuario está navegando?
  → El sistema detecta la expiración y redirige a Login con un mensaje
  informativo.
- ¿Qué pasa si el usuario borra las cookies/almacenamiento local? → La sesión
  queda inválida; el próximo acceso a una ruta protegida redirige a Login.
- ¿Qué pasa si el login es exitoso pero el documento `usuarios/{uid}` no existe
  (fallo previo de registro) y la creación del documento también falla en este
  intento? → Se muestra un mensaje de error descriptivo; el usuario permanece
  en Login y puede reintentar.

---

## Requirements

### Requisitos funcionales

- **FR-001**: La pantalla de login DEBE incluir campos de email y contraseña.
- **FR-002**: El sistema DEBE validar el formato de email en el frontend antes
  de enviar el formulario.
- **FR-003**: El sistema DEBE mostrar un mensaje de error genérico ante
  credenciales incorrectas, sin revelar si el email existe.
- **FR-004**: El sistema DEBE ofrecer recuperación de contraseña por email
  desde la pantalla de login.
- **FR-005**: La opción de cerrar sesión DEBE estar disponible desde todas las
  pantallas autenticadas.
- **FR-006**: Al cerrar sesión, el usuario DEBE ser redirigido a Login.
- **FR-007**: Todas las rutas protegidas (Home, Rutinas, panel admin) DEBEN
  redirigir a Login si no hay sesión activa. La ruta intentada DEBE conservarse
  para redirigir al usuario a ella tras el login exitoso.
- **FR-008**: Login y Register DEBEN redirigir a Home si ya hay sesión activa.
- **FR-010**: Tras el login exitoso, el usuario DEBE ser redirigido a la ruta
  original que intentaba acceder. Si no había destino previo (acceso directo
  a Login), DEBE redirigirse a Home.
- **FR-009**: En cada login exitoso, la app DEBE verificar la existencia del
  documento `usuarios/{uid}` en Firestore. Si no existe, DEBE crearlo con los
  datos disponibles en el token (email, rol "usuario", fechaAlta) antes de
  redirigir a Home. Si la creación falla, DEBE mostrar un mensaje de error
  descriptivo y mantener al usuario en Login.
- **FR-011**: La sesión del usuario DEBE persistir localmente aunque se cierre
  el navegador o el dispositivo (modo de persistencia LOCAL del SDK de
  autenticación). La sesión solo termina por cierre explícito (logout) o por
  inactividad gestionada por el proveedor de autenticación.

---

## Success Criteria

- **SC-001**: Un usuario puede iniciar sesión en menos de 30 segundos desde que
  abre la pantalla de login.
- **SC-002**: El 100 % de los accesos a rutas protegidas sin sesión activa son
  redirigidos a Login (ninguna ruta protegida es accesible sin autenticación).
- **SC-003**: El mensaje de error ante credenciales incorrectas no revela si el
  email está o no registrado.

---

## Assumptions

- La recuperación de contraseña es la funcionalidad nativa del proveedor de
  autenticación; no se implementa lógica de envío de email propia.
- La sesión persiste localmente aunque se cierre el navegador o el dispositivo
  (persistencia LOCAL de Firebase SDK). El usuario solo necesita loguearse en la
  primera visita; la sesión se mantiene hasta un logout explícito o inactividad
  gestionada por el proveedor. No se implementa lógica de "recordarme" adicional.
- El botón de cerrar sesión es visible en la barra de navegación de todas las
  pantallas autenticadas.

---

## Constitution Constraints *(no negociables)*

- Autenticación exclusivamente vía Firebase Authentication.
- El sistema de tokens (JWT) es gestionado por Firebase; prohibido implementar
  un sistema paralelo propio.
- La expiración y refresco de tokens es responsabilidad del proveedor de
  autenticación; no reimplementar.
- Credenciales de configuración en variables de entorno; sin hardcodeo.
