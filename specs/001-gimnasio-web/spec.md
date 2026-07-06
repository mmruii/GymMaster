# Índice de Especificaciones: Gimnasio Web

**Feature Branch**: `001-gimnasio-web`

**Creado**: 2026-07-06

**Estado**: Índice — cada feature tiene su propia carpeta y spec atómica

## Specs atómicas

| # | Carpeta | Feature | Fase | Prioridad |
|---|---------|---------|------|-----------|
| 1 | `002-fase0-deploy/` | Validación de deploy mínimo | Fase 0 | P0 — Prerequisito |
| 2 | `003-auth-register/` | Registro de usuarios | Fase 1 | P1 |
| 3 | `004-auth-login/` | Login y gestión de sesión | Fase 1 | P1 |
| 4 | `005-rutinas/` | ABM de Rutinas | Fase 1 | P2 — MVP |
| 5 | `006-ejercicios/` | ABM de Ejercicios | Fase 1 | P2 |
| 6 | `007-home/` | Home / Dashboard | Fase 1 | P3 |
| 7 | `008-admin-panel/` | Panel de Administración | Fase 1 | P4 |

## Orden de implementación obligatorio

```
Fase 0: [002] deploy mínimo
            ↓ (solo si Fase 0 está desplegada y validada)
Fase 1: [003] register → [004] login → [005] rutinas → [006] ejercicios
                                      → [007] home (depende de 005/006)
                                      → [008] admin-panel (depende de todos)
```

## Entidades del dominio

- **Usuario** → `usuarios/{uid}` · email, rol, fechaAlta
- **Rutina** → `usuarios/{uid}/rutinas/{rutinaId}` · nombre, descripcion, fechas
- **Ejercicio** → `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}` · nombre, peso, repeticiones, series, orden

## Fuera de alcance global

- Estadísticas o gráficos de progreso histórico.
- Compartir rutinas entre usuarios.
- Notificaciones o recordatorios.
- Multi-gimnasio / multi-tenant.
- Pasarelas de pago.
- Aplicaciones móviles nativas.

## Resumen

Aplicación web que permite a los miembros de un gimnasio registrarse, iniciar
sesión y gestionar sus propias rutinas de entrenamiento (ejercicios, peso y
repeticiones), con control de acceso diferenciado por rol (admin / usuario).

---

## Clarifications

### Session 2026-07-06

- Q: ¿Cómo se crea el primer usuario con rol admin en el sistema? → A: Manualmente desde Firebase Console o script de seeds de uso único, fuera del flujo de la app.
- Q: ¿El documento `usuarios/{uid}` del primer admin se crea manualmente o lo genera la app en el primer login? → A: El script de seeds crea ambos (cuenta Auth + documento Firestore). La app asume que todo usuario autenticado tiene su documento.
- Q: ¿Qué ve el admin por defecto al entrar al listado de rutinas (sin filtrar)? → A: Ve sus propias rutinas con un selector adicional para cambiar a cualquier otro usuario; misma UX que usuario regular más selector.

---

## User Scenarios & Testing

### User Story 0 — Validación de deploy mínimo (Prioridad: P0) 🏗️ PREREQUISITO

Como **equipo de desarrollo**, necesito desplegar una versión mínima de la
aplicación antes de desarrollar cualquier funcionalidad, para validar que toda
la cadena de infraestructura funciona correctamente de punta a punta.

**Por qué esta prioridad**: Es un prerequisito absoluto. Si la cadena de
infraestructura tiene problemas (build, variables de entorno, permisos del
servicio de hosting), es más barato descubrirlo aquí que después de haber
invertido tiempo en lógica de negocio.

**Test independiente**: Abrir la URL pública del sitio desplegado y verificar
que muestra el mensaje de validación sin errores en consola del navegador.

**Escenarios de aceptación**:

1. **Dado** que el proyecto está inicializado, **cuando** se ejecuta el comando
   de compilación local, **entonces** el proceso termina sin errores y genera
   los archivos de distribución.
2. **Dado** que el proyecto compila correctamente, **cuando** se ejecuta el
   comando de deploy, **entonces** el sitio queda accesible públicamente en la
   URL de hosting asignada.
3. **Dado** que el sitio está desplegado, **cuando** un visitante abre la URL,
   **entonces** ve la página de validación sin ningún error visible en la consola
   del navegador.
4. **Dado** que las variables de entorno de la conexión al servicio de backend
   están configuradas, **cuando** la página carga, **entonces** muestra
   confirmación de que la conexión fue exitosa.
5. **Dado** que las variables de entorno son sensibles, **cuando** se inspeccionan
   los archivos del repositorio, **entonces** no existe ninguna credencial
   hardcodeada (solo el archivo de ejemplo sin valores reales).

---

### User Story 1 — Registro de nuevos usuarios (Prioridad: P1)

Como **visitante sin cuenta**, quiero registrarme con mi email y una contraseña
para poder empezar a usar la aplicación.

**Por qué esta prioridad**: Sin registro no hay usuarios; es la puerta de entrada
al producto. Debe estar disponible antes que cualquier otra funcionalidad autenticada.

**Test independiente**: Completar el formulario de registro con datos válidos y
verificar que el sistema crea la cuenta, asigna rol "usuario" y redirige al home.

**Escenarios de aceptación**:

1. **Dado** que soy un visitante no autenticado, **cuando** accedo a la pantalla
   de registro, **entonces** puedo verla sin restricción alguna.
2. **Dado** que completo el formulario con email válido, contraseña que cumple
   los requisitos mínimos y confirmación correcta, **cuando** envío el formulario,
   **entonces** se crea mi cuenta, se me asigna automáticamente el rol "usuario",
   quedo logueado y soy redirigido a Home.
3. **Dado** que intento registrarme, **cuando** ingreso un email que ya está
   registrado, **entonces** veo un mensaje de error claro y el formulario no
   procesa el alta.
4. **Dado** que intento registrarme, **cuando** ingreso una contraseña que no
   supera el mínimo de caracteres, **entonces** veo el error de validación antes
   de enviar el formulario.
5. **Dado** que intento registrarme, **cuando** la contraseña y su confirmación
   no coinciden, **entonces** veo el error de validación antes de enviar.
6. **Dado** que ya estoy autenticado, **cuando** intento acceder a la pantalla de
   registro, **entonces** soy redirigido automáticamente a Home.
7. **Dado** que el rol se asigna durante el registro, **cuando** inspecciono el
   documento de mi usuario en el sistema, **entonces** el campo rol tiene
   exclusivamente el valor "usuario" (nunca "admin"), sin posibilidad de que el
   formulario lo modifique.

---

### User Story 2 — Inicio de sesión y gestión de sesión (Prioridad: P1)

Como **usuario registrado**, quiero iniciar sesión con mi email y contraseña
para acceder a mis rutinas, y poder cerrar sesión desde cualquier pantalla.

**Por qué esta prioridad**: El acceso seguro a la sesión es el segundo pilar
básico del producto; sin él no hay funcionalidad protegida accesible.

**Test independiente**: Iniciar sesión con credenciales válidas, navegar a la
sección de Rutinas y luego cerrar sesión; verificar que cada paso funciona
aisladamente.

**Escenarios de aceptación**:

1. **Dado** que soy un usuario registrado no autenticado, **cuando** ingreso mis
   credenciales correctas, **entonces** accedo a Home.
2. **Dado** que intento iniciar sesión, **cuando** ingreso credenciales
   incorrectas, **entonces** veo un mensaje de error claro (sin revelar si el
   email o la contraseña es el dato incorrecto).
3. **Dado** que intento iniciar sesión, **cuando** ingreso un email con formato
   inválido, **entonces** veo el error de validación antes de enviar.
4. **Dado** que olvidé mi contraseña, **cuando** solicito un restablecimiento
   desde la pantalla de login, **entonces** recibo un correo con el enlace para
   crear una nueva contraseña.
5. **Dado** que estoy autenticado, **cuando** hago clic en "Cerrar sesión",
   **entonces** mi sesión termina y soy redirigido a Login.
6. **Dado** que no estoy autenticado, **cuando** intento acceder a Home, Rutinas
   o al panel admin directamente por URL, **entonces** soy redirigido a Login.
7. **Dado** que ya estoy autenticado, **cuando** intento acceder a Login o
   Register, **entonces** soy redirigido a Home.

---

### User Story 3 — Creación y listado de rutinas (Prioridad: P2) 🎯 MVP

Como **usuario logueado**, quiero crear rutinas de entrenamiento y ver la lista
de mis rutinas existentes, para organizar mis sesiones de ejercicio.

**Por qué esta prioridad**: Es el núcleo del producto. Sin rutinas la aplicación
no tiene valor para el usuario final.

**Test independiente**: Crear una nueva rutina con nombre y descripción, y
verificar que aparece en el listado propio del usuario sin ser visible para
otros usuarios.

**Escenarios de aceptación**:

1. **Dado** que estoy autenticado, **cuando** creo una rutina con nombre válido,
   **entonces** la rutina queda guardada y aparece en mi listado.
2. **Dado** que intento crear una rutina, **cuando** dejo el nombre vacío,
   **entonces** el sistema rechaza el guardado con un mensaje de error.
3. **Dado** que tengo rutinas creadas, **cuando** accedo a mi listado, **entonces**
   solo veo mis propias rutinas (nunca las de otros usuarios).
4. **Dado** que soy un usuario con rol "usuario", **cuando** accedo al listado,
   **entonces** no veo rutinas de ningún otro usuario aunque manipule la URL.
5. **Dado** que quiero eliminar una rutina, **cuando** selecciono la opción de
   borrado, **entonces** el sistema solicita confirmación antes de eliminar
   definitivamente.
6. **Dado** que confirmo el borrado de una rutina, **cuando** la operación
   finaliza, **entonces** la rutina ya no aparece en el listado.
7. **Dado** que soy admin y accedo al listado de rutinas, **cuando** la página
   carga, **entonces** veo por defecto mis propias rutinas más un selector de
   usuario que no aparece para usuarios con rol "usuario".
8. **Dado** que soy admin y selecciono otro usuario en el selector, **cuando**
   aplico el filtro, **entonces** el listado muestra las rutinas de ese usuario.

---

### User Story 4 — Gestión de ejercicios dentro de una rutina (Prioridad: P2)

Como **usuario logueado**, quiero agregar, editar y eliminar ejercicios dentro de
mis rutinas, registrando nombre, peso y repeticiones para llevar seguimiento de
mi entrenamiento.

**Por qué esta prioridad**: Complemento directo del US3; sin ejercicios las
rutinas no tienen contenido útil.

**Test independiente**: Agregar un ejercicio a una rutina existente con todos sus
campos obligatorios, editarlo y luego borrarlo; verificar que cada operación
persiste correctamente.

**Escenarios de aceptación**:

1. **Dado** que tengo una rutina, **cuando** agrego un ejercicio con nombre,
   peso (≥ 0) y repeticiones (> 0) válidos, **entonces** el ejercicio queda
   guardado dentro de esa rutina.
2. **Dado** que intento guardar un ejercicio, **cuando** el peso es negativo,
   **entonces** el sistema rechaza el guardado con mensaje de error (tanto en el
   formulario como por las reglas del servicio de persistencia).
3. **Dado** que intento guardar un ejercicio, **cuando** las repeticiones son 0
   o negativas, **entonces** el sistema rechaza el guardado con mensaje de error.
4. **Dado** que intento guardar un ejercicio, **cuando** el nombre está vacío,
   **entonces** el sistema rechaza el guardado con mensaje de error.
5. **Dado** que un ejercicio existe, **cuando** edito su peso o repeticiones,
   **entonces** el cambio queda guardado y se refleja en la vista de detalle.
6. **Dado** que quiero eliminar un ejercicio, **cuando** confirmo el borrado,
   **entonces** el ejercicio se elimina de la rutina pero la rutina permanece.

---

### User Story 5 — Home / Dashboard del usuario (Prioridad: P3)

Como **usuario logueado**, quiero ver una pantalla de bienvenida con un resumen
de mi actividad para tener una visión rápida de mi progreso y navegar
fácilmente a mis rutinas.

**Por qué esta prioridad**: Mejora la experiencia post-login, pero la aplicación
es funcional sin él; depende de US3 y US4 para mostrar datos significativos.

**Test independiente**: Iniciar sesión y verificar que Home muestra el nombre/email
del usuario, la cantidad de rutinas y un acceso directo a la sección Rutinas.

**Escenarios de aceptación**:

1. **Dado** que inicio sesión, **cuando** llego a Home, **entonces** veo mi
   email o nombre y mi rol actual.
2. **Dado** que tengo rutinas creadas, **cuando** estoy en Home, **entonces** veo
   la cantidad total de mis rutinas.
3. **Dado** que estoy en Home, **cuando** hago clic en el acceso rápido a Rutinas,
   **entonces** navego directamente al listado de mis rutinas.
4. **Dado** que soy admin, **cuando** estoy en Home, **entonces** veo además un
   acceso al panel de administración que no aparece para usuarios regulares.

---

### User Story 6 — Panel de administración (Prioridad: P4)

Como **admin**, quiero ver todos los usuarios registrados y sus rutinas, y poder
cambiar el rol de un usuario, para gestionar los permisos de la plataforma.

**Por qué esta prioridad**: Funcionalidad avanzada de gestión; depende de que
todo lo anterior esté funcionando.

**Test independiente**: Acceder al panel admin con un usuario con rol admin,
cambiar el rol de otro usuario y verificar que el cambio se refleja; luego
intentar acceder al panel con un usuario regular y verificar que es rechazado.

**Escenarios de aceptación**:

1. **Dado** que soy admin, **cuando** accedo al panel de administración, **entonces**
   veo el listado de todos los usuarios (email, rol, fecha de alta).
2. **Dado** que soy admin, **cuando** cambio el rol de un usuario de "usuario"
   a "admin" (o viceversa), **entonces** el cambio se persiste y el usuario
   afectado refleja el nuevo rol en su próximo inicio de sesión.
3. **Dado** que soy un usuario con rol "usuario", **cuando** intento acceder al
   panel admin directamente por URL, **entonces** soy rechazado y redirigido a
   Home.
4. **Dado** que la validación de acceso admin ocurre en la lógica de permisos del
   servicio de persistencia, **cuando** un usuario sin rol admin intenta leer
   datos del panel vía manipulación directa, **entonces** la operación es
   denegada por las reglas del servicio (no solo por el frontend).

*Nota: el panel de administración muestra un botón "Ver rutinas" por usuario
que redirige a la sección Rutinas con ese usuario pre-seleccionado (ver spec 008,
US3). La vista real de rutinas es siempre la sección Rutinas con el selector
de usuario.*

---

### Casos borde

- ¿Qué pasa si un admin intenta cambiar su propio rol? → El sistema debe impedirlo
  para evitar quedar sin administradores.
- ¿Qué pasa si se pierde la conexión durante el guardado de un ejercicio?
  → Se muestra un mensaje de error; el dato parcial no queda guardado.
- ¿Qué pasa si un usuario intenta acceder a la URL de una rutina de otro usuario?
  → Las reglas de permisos del servicio de persistencia deniegan el acceso,
  independientemente de lo que haga el frontend.
- ¿Qué pasa si las variables de entorno no están configuradas al iniciar
  localmente? → La aplicación muestra un error claro de configuración faltante,
  no un error críptico en runtime.
- ¿Qué pasa si el email ingresado en Register ya existe? → Mensaje de error
  específico sin revelar información adicional de la cuenta existente.

---

## Requirements

### Requisitos funcionales

**Fase 0 — Infraestructura**

- **FR-001**: La aplicación DEBE compilar localmente sin errores.
- **FR-002**: La aplicación DEBE desplegarse exitosamente al servicio de hosting
  y ser accesible públicamente.
- **FR-003**: La conexión con el servicio de backend DEBE inicializarse a través
  de variables de entorno (nunca valores hardcodeados en el código).
- **FR-004**: DEBE existir un archivo `.env.example` con los nombres de todas las
  variables necesarias, sin valores reales.

**Autenticación y sesión**

- **FR-005**: El sistema DEBE permitir el registro de nuevos usuarios con email y
  contraseña.
- **FR-006**: El sistema DEBE forzar el rol "usuario" en el momento del registro,
  sin posibilidad de que el cliente lo modifique.
- **FR-007**: El sistema DEBE permitir el inicio de sesión con email y contraseña.
- **FR-008**: Los usuarios DEBEN poder solicitar el restablecimiento de contraseña
  por email.
- **FR-009**: Los usuarios DEBEN poder cerrar sesión desde cualquier pantalla
  autenticada.
- **FR-010**: Las rutas protegidas DEBEN redirigir a Login si no hay sesión activa.
- **FR-011**: Las rutas de Login y Register DEBEN redirigir a Home si ya hay
  sesión activa.

**Rutinas**

- **FR-012**: Cada usuario DEBE poder crear rutinas con nombre (obligatorio) y
  descripción (opcional).
- **FR-013**: Cada usuario DEBE poder editar el nombre y descripción de sus
  rutinas.
- **FR-014**: Cada usuario DEBE poder eliminar sus rutinas (con confirmación).
- **FR-015**: El listado de rutinas de un usuario DEBE mostrar únicamente sus
  propias rutinas.

**Ejercicios**

- **FR-016**: Los usuarios DEBEN poder agregar ejercicios a sus rutinas, con:
  nombre (obligatorio), peso en kg (obligatorio, ≥ 0), repeticiones (obligatorio,
  entero > 0), series (opcional) y orden (opcional).
- **FR-017**: Los usuarios DEBEN poder editar cualquier campo de un ejercicio
  existente.
- **FR-018**: Los usuarios DEBEN poder eliminar ejercicios individuales de una
  rutina (con confirmación).
- **FR-019**: El sistema DEBE rechazar el guardado de ejercicios con peso negativo,
  repeticiones ≤ 0 o nombre vacío, tanto en el frontend como en las reglas del
  servicio de persistencia.

**Control de acceso**

- **FR-020**: Un usuario con rol "usuario" DEBE acceder únicamente a sus propios
  datos. Las reglas del servicio de persistencia son la fuente de verdad (no solo
  el frontend).
- **FR-021**: Un usuario con rol "admin" DEBE poder ver rutinas de cualquier
  usuario desde la sección Rutinas, mediante un selector de usuario visible
  exclusivamente para admins. Por defecto, el admin ve sus propias rutinas
  al ingresar a la sección (misma UX que usuario regular, con selector adicional).
- **FR-022**: Solo un admin existente DEBE poder modificar el rol de otro usuario.
- **FR-023**: El panel de administración DEBE ser inaccesible para usuarios con
  rol "usuario", incluso por manipulación directa de URL o del servicio de
  persistencia.
- **FR-024**: La aplicación NO DEBE proveer ninguna ruta ni mecanismo accesible
  desde el cliente para crear el primer rol "admin". El bootstrap del primer
  admin DEBE realizarse fuera del flujo de la app (Firebase Console o script
  de seeds de uso único).
- **FR-025**: El script de seeds DEBE crear el documento `usuarios/{uid}` en
  Firestore para el primer admin (email, rol "admin", fechaAlta). La app DEBE
  asumir que todo usuario autenticado tiene su documento en Firestore; no existe
  lógica de creación diferida en el primer login.

### Entidades clave

- **Usuario**: representa a un miembro del gimnasio o administrador. Atributos:
  identificador único, email, rol ("admin" | "usuario"), fecha de alta. Relación:
  posee cero o más Rutinas.

- **Rutina**: plan de entrenamiento de un usuario. Atributos: nombre (obligatorio),
  descripción (opcional), fecha de creación, fecha de última modificación,
  referencia al usuario propietario. Relación: pertenece a un Usuario, contiene
  cero o más Ejercicios.

- **Ejercicio**: actividad individual dentro de una rutina. Atributos: nombre
  (obligatorio), peso en kg (≥ 0, obligatorio), repeticiones (entero > 0,
  obligatorio), series (opcional), orden (opcional). Relación: pertenece a una
  Rutina.

---

## Success Criteria

### Resultados medibles

- **SC-001**: Un visitante puede completar el registro de una nueva cuenta en
  menos de 2 minutos desde que abre la aplicación por primera vez.
- **SC-002**: Un usuario registrado puede crear una rutina con al menos un
  ejercicio en menos de 3 minutos desde el inicio de sesión.
- **SC-003**: El 100 % de los intentos de acceso no autorizado a datos de otro
  usuario son denegados por las reglas del servicio de persistencia
  (independientemente del comportamiento del frontend).
- **SC-004**: No existe ninguna forma de que un visitante o usuario regular
  obtenga el rol "admin" sin que un administrador existente lo otorgue
  explícitamente.
- **SC-005**: La aplicación es accesible desde la URL pública de hosting en menos
  de 5 segundos en una conexión estándar.
- **SC-006**: Todas las operaciones de guardado muestran retroalimentación clara
  (éxito o error) en menos de 3 segundos.
- **SC-007**: El 100 % de las credenciales y configuraciones sensibles están
  en variables de entorno; ninguna aparece en el historial de git.

---

## Assumptions

- Los usuarios acceden a la aplicación desde un navegador web moderno en
  computadora de escritorio; el soporte móvil nativo está fuera de alcance.
- El gimnasio tiene una única instancia (sin multi-tenant ni multi-sucursal).
- No se requiere verificación de email al registrarse; el alta es inmediata.
- La contraseña mínima requerida es de 6 caracteres (estándar del proveedor de
  autenticación elegido).
- El campo "series" en Ejercicio es completamente opcional; puede omitirse sin
  que la rutina sea inválida.
- No hay límite definido de rutinas por usuario ni de ejercicios por rutina para
  esta versión.
- Un admin no puede eliminarse a sí mismo ni cambiar su propio rol para evitar
  quedar sin administradores.
- El primer usuario con rol "admin" se crea manualmente fuera del flujo de la
  aplicación (Firebase Console o script de seeds de uso único). La app no provee
  ningún mecanismo de "primer admin" accesible desde el cliente.
- El script de seeds que crea el primer admin DEBE crear también su documento
  `usuarios/{uid}` en Firestore (con email, rol "admin" y fechaAlta). La app
  asume que todo usuario autenticado tiene su documento en Firestore; no existe
  lógica de creación diferida en el primer login.
- Las fechas se almacenan como timestamp del servidor para evitar inconsistencias
  de zona horaria del cliente.

---

## Constitution Constraints *(no negociables)*

Las siguientes restricciones de `.specify/memory/constitution.md` v1.0.0 aplican
a todas las features de este proyecto:

- El stack DEBE ser React + Firebase SDK (sin backend propio salvo enmienda).
- La autenticación DEBE usar Firebase Auth + Custom Claims. Sin JWT propio paralelo.
- Las credenciales NO DEBEN hardcodearse; usar `.env` y GitHub Secrets.
- Las reglas de Firestore son la capa de seguridad autoritativa (deny-by-default).
- La estructura de datos DEBE seguir la jerarquía `usuarios/{uid}/rutinas/{rutinaId}`.
- La Fase 0 DEBE estar desplegada y validada antes de iniciar cualquier
  implementación de Fase 1.
- Fuera de alcance (sin enmienda): pagos, notificaciones push, apps nativas, JWT propio.

---

## Fuera de alcance

- Estadísticas o gráficos de progreso histórico.
- Compartir rutinas entre usuarios.
- Notificaciones o recordatorios.
- Multi-gimnasio / multi-tenant.
- Pasarelas de pago.
- Aplicaciones móviles nativas (iOS / Android).
