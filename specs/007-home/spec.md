# Especificación: Home / Dashboard

**Carpeta**: `007-home`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 1 — Producto funcional
**Prioridad**: P3
**Depende de**: `003-auth-register`, `004-auth-login`, `005-rutinas`

## Resumen

Pantalla de bienvenida post-login que muestra información contextual del usuario
(email, rol) y un resumen de su actividad. El contenido varía según el rol:
los usuarios ven su propio resumen (cantidad de rutinas, última modificación);
los admins ven estadísticas globales de la plataforma y acceso al panel de
administración. Los admins no tienen rutinas propias.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Qué datos del resumen ve el admin en Home? → A: Estadísticas globales: total de usuarios registrados y total de rutinas en la plataforma. El admin nunca tiene rutinas propias; no se muestra resumen personal de rutinas para el rol admin.
- Q: ¿Cuándo se refleja un cambio de rol en el contenido de Home? → A: Solo tras cerrar sesión e iniciar nuevamente, o cuando el token se refresca automáticamente (~1 hora). No se fuerza el refresco inmediato al recargar la página.
- Q: ¿Las estadísticas globales del admin se calculan en tiempo real o con contadores pre-calculados? → A: ~~Contadores pre-calculados en `stats/global` vía Cloud Function.~~ **Actualizado 2026-07-06**: Se usa `getCountFromServer` en tiempo real sobre `collection('usuarios')` y `collectionGroup('rutinas')`. Cloud Functions no están disponibles (plan Spark). El documento `stats/global` no se usa.

---

## User Scenarios & Testing

### User Story 1 — Dashboard del usuario regular (Prioridad: P1)

Como **usuario logueado con rol "usuario"**, quiero ver una pantalla de
bienvenida con mi información y un acceso rápido a mis rutinas para orientarme
rápidamente al ingresar a la aplicación.

**Test independiente**: Iniciar sesión con cuenta de usuario regular y verificar
que Home muestra el email, el rol, la cantidad de rutinas propias y el acceso
a la sección Rutinas.

**Escenarios de aceptación**:

1. **Dado** que inicio sesión con rol "usuario",
   **cuando** llego a Home,
   **entonces** veo mi email y mi rol ("usuario").

2. **Dado** que tengo rutinas creadas,
   **cuando** estoy en Home,
   **entonces** veo la cantidad total de mis rutinas.

3. **Dado** que tengo rutinas,
   **cuando** estoy en Home,
   **entonces** veo el nombre o fecha de la última rutina modificada.

4. **Dado** que no tengo rutinas todavía,
   **cuando** estoy en Home,
   **entonces** veo un mensaje de bienvenida y una invitación a crear la
   primera rutina.

5. **Dado** que estoy en Home,
   **cuando** hago clic en el acceso rápido a Rutinas,
   **entonces** navego directamente al listado de mis rutinas.

---

### User Story 2 — Dashboard del admin (Prioridad: P2)

Como **usuario con rol "admin"**, quiero ver en Home estadísticas globales de
la plataforma y acceso al panel de administración, ya que no tengo rutinas
propias.

**Test independiente**: Iniciar sesión con cuenta admin y verificar que Home
muestra estadísticas globales, acceso al panel admin y no muestra resumen
personal de rutinas.

**Escenarios de aceptación**:

1. **Dado** que inicio sesión con rol "admin",
   **cuando** llego a Home,
   **entonces** veo mi email, mi rol ("admin"), el total de usuarios registrados
   en la plataforma y el total de rutinas existentes.

2. **Dado** que soy admin,
   **cuando** estoy en Home,
   **entonces** veo un acceso visible al panel de administración.

3. **Dado** que soy admin,
   **cuando** estoy en Home,
   **entonces** no veo ningún resumen personal de rutinas (el admin no tiene
   rutinas propias).

4. **Dado** que soy un usuario con rol "usuario",
   **cuando** estoy en Home,
   **entonces** no veo ningún acceso al panel de administración ni estadísticas
   globales.

5. **Dado** que el rol del usuario cambia (por acción de un admin),
   **cuando** el usuario afectado cierra sesión e inicia nuevamente (o cuando
   su token se refresca automáticamente, ~1 hora),
   **entonces** Home muestra el contenido correspondiente al nuevo rol.
   No se garantiza reflejo inmediato al recargar sin un nuevo login.

---

### Casos borde

- ¿Qué pasa si el usuario tiene 0 rutinas? → Home muestra un estado vacío
  con invitación a crear la primera rutina, sin errores.
- ¿Qué pasa si la carga de los datos de resumen falla? → Home muestra el
  saludo con email/rol y un indicador de error para el resumen, sin romper
  la pantalla completa.
- ¿Qué pasa si un usuario cuyo rol cambia recarga Home sin cerrar sesión?
  → El contenido mostrado corresponde al rol del token vigente. El nuevo rol
  no se garantiza hasta el próximo login o refresco automático del token.

---

## Requirements

### Requisitos funcionales

- **FR-001**: Home DEBE mostrar el email y el rol del usuario autenticado.
- **FR-002**: Para usuarios con rol "usuario", Home DEBE mostrar la cantidad
  total de sus rutinas propias.
- **FR-003**: Para usuarios con rol "usuario", Home DEBE mostrar la fecha o
  nombre de la última rutina propia modificada (si existe alguna).
- **FR-004**: Home DEBE incluir un acceso directo a la sección Rutinas
  (solo para usuarios con rol "usuario").
- **FR-005**: Si el usuario con rol "usuario" no tiene rutinas, Home DEBE
  mostrar un mensaje de estado vacío con invitación a crear la primera.
- **FR-006**: Para usuarios con rol "admin", Home DEBE mostrar estadísticas
  globales: total de usuarios registrados y total de rutinas en la plataforma.
  Estos valores se leen del documento `stats/global` en Firestore (contadores
  pre-calculados); no se consultan las colecciones completas en tiempo real.
- **FR-007**: Si el usuario tiene rol "admin", Home DEBE mostrar un acceso
  al panel de administración.
- **FR-008**: El acceso al panel admin y las estadísticas globales NO DEBEN
  ser visibles para usuarios con rol "usuario".
- **FR-009**: El resumen personal de rutinas NO DEBE mostrarse para usuarios
  con rol "admin" (el admin no tiene rutinas propias).
- **FR-010**: Home DEBE ser accesible únicamente para usuarios autenticados;
  los no autenticados son redirigidos a Login.

---

## Success Criteria

- **SC-001**: Home carga y muestra todos los datos del usuario en menos de
  3 segundos.
- **SC-002**: El contenido mostrado corresponde exactamente al rol del usuario
  autenticado: datos propios para "usuario", estadísticas globales para "admin".
- **SC-003**: El acceso al panel admin y las estadísticas globales nunca son
  visibles para usuarios con rol "usuario", incluso si la carga de datos tarda.

---

## Assumptions

- Home es la pantalla a la que se redirige después del login y del registro.
- Los datos de resumen del usuario regular (cantidad de rutinas, última
  modificación) se obtienen del servicio de persistencia del usuario autenticado.
- Las estadísticas globales del admin (total usuarios, total rutinas) se leen
  del documento `stats/global` en Firestore, donde una Cloud Function mantiene
  los contadores actualizados al alta/baja de usuarios y rutinas. No se hacen
  consultas de conteo en tiempo real sobre las colecciones completas.
- La pantalla no muestra rutinas completas ni ejercicios; solo el resumen
  numérico y navegación.
- El rol "admin" no tiene rutinas propias; su cuenta existe exclusivamente para
  administrar la plataforma.
- El cambio de rol de un usuario se refleja en Home solo tras un nuevo inicio
  de sesión o el refresco automático del token (~1 hora). No se implementa
  lógica de refresco forzado; este es el comportamiento nativo de Firebase.

---

## Constitution Constraints *(no negociables)*

- Los datos mostrados en Home provienen del servicio de persistencia mediante
  el SDK de Firebase; sin backend intermedio.
- El acceso al panel admin se controla por Custom Claim del token; el frontend
  solo muestra u oculta el acceso según el claim, pero el panel admin tiene
  su propia protección independiente.
- Home es una ruta protegida; sin sesión activa redirige a Login.
