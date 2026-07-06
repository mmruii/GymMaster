# Especificación: ABM de Rutinas

**Carpeta**: `005-rutinas`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 1 — Producto funcional
**Prioridad**: P2 — MVP
**Depende de**: `003-auth-register`, `004-auth-login`

## Resumen

Gestión completa (alta, baja, modificación y listado) de rutinas de entrenamiento
propias del usuario. Cada usuario ve y gestiona únicamente sus propias rutinas.
El admin puede ver rutinas de cualquier usuario. Las reglas del servicio de
persistencia son la fuente de verdad del control de acceso.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Agregar, editar o eliminar un ejercicio actualiza `fechaModificacion` de la rutina? → A: Sí. Cualquier cambio en la rutina o en sus ejercicios (alta/edición/eliminación) actualiza `fechaModificacion` automáticamente.
- Q: ¿El admin puede editar y eliminar rutinas ajenas, o solo leerlas? → A: El admin puede leer y eliminar rutinas completas de cualquier usuario, pero no editarlas. La edición de nombre/descripción es exclusiva del propietario.
- Q: ¿Cómo se eliminan los ejercicios al borrar una rutina (Firestore no elimina subcolecciones automáticamente)? → A: Mediante cascade delete en el cliente (sin Cloud Functions — plan Spark).
- Q: ¿Por qué campo se ordena el listado de rutinas ("más reciente a más antigua")? → A: Por `fechaCreacion` descendente. No por `fechaModificacion`.
- Q: ¿Cómo se visualizan los ejercicios de una rutina? → A: La tarjeta de rutina en `/rutinas` es desplegable. Al expandirla muestra los ejercicios como sub-módulos colapsables. El campo `descripcion` de la rutina queda eliminado de la UI (no del modelo de datos). Cada sub-módulo de ejercicio muestra nombre, peso y repeticiones como campos separados y también es colapsable.

---

## User Scenarios & Testing

### User Story 1 — Crear una rutina (Prioridad: P1)

Como **usuario logueado**, quiero crear una nueva rutina de entrenamiento con
nombre y descripción para organizar mis sesiones.

**Test independiente**: Crear una rutina con nombre válido y verificar que
aparece en el listado del usuario y no en el de otro usuario.

**Escenarios de aceptación**:

1. **Dado** que estoy autenticado,
   **cuando** creo una rutina con un nombre válido (no vacío),
   **entonces** la rutina queda guardada y aparece en mi listado personal.

2. **Dado** que intento crear una rutina,
   **cuando** dejo el nombre vacío,
   **entonces** el sistema rechaza el guardado con un mensaje de error
   (tanto en el formulario como por las reglas del servicio de persistencia).

3. **Dado** que creo una rutina,
   **cuando** inspecciono sus datos en el servicio de persistencia,
   **entonces** el documento tiene registradas la fecha de creación y la
   referencia al usuario propietario (uid).

---

### User Story 2 — Listar rutinas propias (Prioridad: P1)

Como **usuario logueado**, quiero ver el listado de mis rutinas para acceder
a ellas y gestionarlas.

**Test independiente**: Con dos cuentas de usuario distintas, cada una con
rutinas creadas, verificar que cada usuario solo ve las propias.

**Escenarios de aceptación**:

1. **Dado** que tengo rutinas creadas,
   **cuando** accedo a la sección Rutinas,
   **entonces** veo únicamente mis propias rutinas ordenadas por `fechaCreacion`
   descendente (la más recientemente creada primero).

2. **Dado** que soy un usuario con rol "usuario",
   **cuando** accedo al listado,
   **entonces** no veo rutinas de ningún otro usuario,
   incluso si manipulo la URL o las llamadas al servicio de persistencia.

3. **Dado** que no tengo rutinas aún,
   **cuando** accedo a la sección Rutinas,
   **entonces** veo un mensaje indicando que no hay rutinas y una opción
   para crear la primera.

---

### User Story 3 — Editar una rutina (Prioridad: P2)

Como **usuario logueado**, quiero editar el nombre o descripción de una rutina
existente para mantener la información actualizada.

**Test independiente**: Editar el nombre de una rutina y verificar que el
cambio se persiste y se refleja en el listado.

**Escenarios de aceptación**:

1. **Dado** que tengo una rutina,
   **cuando** edito su nombre con un valor válido y guardo,
   **entonces** el cambio queda persistido y se refleja en el listado.

2. **Dado** que intento editar una rutina,
   **cuando** borro el nombre y guardo,
   **entonces** el sistema rechaza el guardado con mensaje de error.

3. **Dado** que edito una rutina (nombre, descripción) o realizo cualquier
   cambio en sus ejercicios (alta, edición o eliminación),
   **cuando** guardo el cambio,
   **entonces** la fecha de última modificación de la rutina se actualiza
   automáticamente al timestamp del servidor.

---

### User Story 4 — Eliminar una rutina (Prioridad: P2)

Como **usuario logueado**, quiero eliminar rutinas que ya no uso para mantener
mi listado limpio.

**Test independiente**: Eliminar una rutina y verificar que desaparece del
listado junto con todos sus ejercicios.

**Escenarios de aceptación**:

1. **Dado** que tengo una rutina,
   **cuando** selecciono la opción de eliminar,
   **entonces** el sistema solicita confirmación antes de proceder.

2. **Dado** que confirmo la eliminación,
   **cuando** la operación finaliza,
   **entonces** la rutina y todos sus ejercicios desaparecen del listado
   y del servicio de persistencia.

3. **Dado** que cancelo la confirmación de eliminación,
   **cuando** el diálogo se cierra,
   **entonces** la rutina permanece sin cambios.

---

### User Story 5 — Admin visualiza rutinas de cualquier usuario (Prioridad: P3)

Como **admin**, quiero ver las rutinas de cualquier usuario para supervisar
el uso de la plataforma.

**Test independiente**: Con cuenta admin, acceder al listado de un usuario
específico y verificar que se ven sus rutinas sin modificar nada.

**Escenarios de aceptación**:

1. **Dado** que soy admin,
   **cuando** accedo a la sección Rutinas,
   **entonces** veo directamente el selector de usuario sin listado propio
   (el admin no tiene rutinas propias); debo seleccionar un usuario para
   ver sus rutinas.

2. **Dado** que soy admin y selecciono un usuario,
   **cuando** se carga el listado,
   **entonces** veo las rutinas de ese usuario en modo lectura, con opción de
   eliminar la rutina completa pero sin opción de editar su nombre ni descripción.

3. **Dado** que soy admin y elimino la rutina completa de otro usuario,
   **cuando** confirmo la eliminación,
   **entonces** la rutina y todos sus ejercicios se eliminan del sistema.

4. **Dado** que soy un usuario con rol "usuario",
   **cuando** intento acceder a las rutinas de otro usuario manipulando la URL
   o el servicio de persistencia directamente,
   **entonces** la operación es denegada por las reglas del servicio
   (no solo por el frontend).

---

### Casos borde

- ¿Qué pasa si se pierde la conexión durante el guardado de una rutina? → El dato
  parcial no queda guardado; se muestra un mensaje de error con opción de reintentar.
- ¿Qué pasa si el nombre de la rutina tiene solo espacios en blanco? → Se trata
  como nombre vacío y el sistema rechaza el guardado.
- ¿Qué pasa si un usuario intenta acceder a la URL directa de una rutina de
  otro usuario? → Las reglas del servicio de persistencia deniegan la lectura.

---

## Requirements

### Requisitos funcionales

- **FR-001**: Los usuarios autenticados DEBEN poder crear rutinas con nombre
  (obligatorio) y descripción (opcional).
- **FR-002**: El nombre de una rutina NO DEBE ser vacío ni contener solo
  espacios; validado en frontend y en reglas del servicio de persistencia.
- **FR-003**: El listado DEBE mostrar únicamente las rutinas del usuario
  autenticado (o las del usuario seleccionado si es admin).
- **FR-004**: Los usuarios DEBEN poder editar el nombre y la descripción de
  sus propias rutinas.
- **FR-005**: `fechaModificacion` DEBE actualizarse automáticamente (timestamp
  de servidor) ante cualquier cambio en la rutina: edición de nombre o
  descripción, y alta, edición o eliminación de cualquier ejercicio perteneciente
  a la rutina.
- **FR-006**: Los usuarios DEBEN poder eliminar sus propias rutinas, previo
  diálogo de confirmación.
- **FR-007**: La eliminación de una rutina DEBE eliminar también todos sus
  ejercicios asociados. Esta eliminación en cascada es ejecutada por una
  Cloud Function disparada al borrarse el documento de la rutina; aplica
  tanto para el propietario como para el admin.
- **FR-008**: Un usuario con rol "usuario" NO DEBE poder leer, modificar ni
  eliminar rutinas de otros usuarios; las reglas del servicio de persistencia
  son la fuente de verdad.
- **FR-009**: Un admin DEBE poder leer y eliminar rutinas completas de cualquier
  usuario. Un admin NO DEBE poder editar el nombre ni la descripción de rutinas
  ajenas; la edición de contenido es exclusiva del propietario. La eliminación
  de una rutina ajena elimina también todos sus ejercicios (igual que para el
  propietario). Estas restricciones se validan en las reglas de Firestore.

### Entidades clave

- **Rutina**: nombre (obligatorio, no vacío), descripcion (opcional), fechaCreacion
  (timestamp de servidor), fechaModificacion (timestamp de servidor), uid del
  propietario. Relación: pertenece a un Usuario, contiene cero o más Ejercicios.

---

## Success Criteria

- **SC-001**: Un usuario puede crear una rutina en menos de 1 minuto.
- **SC-002**: El 100 % de los accesos a rutinas ajenas son denegados por las
  reglas del servicio de persistencia.
- **SC-003**: El listado de rutinas carga en menos de 3 segundos.
- **SC-004**: Ninguna rutina con nombre vacío puede persistirse en el sistema.

---

## Assumptions

- No hay límite en la cantidad de rutinas por usuario para esta versión.
- La descripción de la rutina es de texto libre sin formato especial.
- El listado se ordena por `fechaCreacion` descendente (la rutina más
  recientemente creada aparece primera). No se usa `fechaModificacion` para el
  orden del listado principal.
- La eliminación de rutinas es permanente (sin papelera o recuperación).

---

## Constitution Constraints *(no negociables)*

- Estructura de datos: `usuarios/{uid}/rutinas/{rutinaId}` en Firestore.
- Las reglas de Firestore son la fuente de verdad de ownership; el frontend
  solo implementa control de acceso a nivel de UX.
- Deny-by-default: acceso explícitamente permitido solo a documentos propios
  (o a todos para admin, validado por Custom Claim). El admin tiene permiso de
  lectura y eliminación de rutinas completas ajenas; la edición de nombre/
  descripción de rutinas ajenas está explícitamente denegada incluso para admin.
- Validación de nombre no vacío en reglas de Firestore además del frontend.
