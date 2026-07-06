# Especificación: ABM de Ejercicios

**Carpeta**: `006-ejercicios`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 1 — Producto funcional
**Prioridad**: P2
**Depende de**: `005-rutinas`

## Resumen

Gestión completa (alta, baja y modificación) de ejercicios dentro de una rutina.
Cada ejercicio registra nombre, peso en kg, repeticiones, series y orden.
Las validaciones de integridad de datos se aplican tanto en el formulario como
en las reglas del servicio de persistencia.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Qué puede hacer el admin con ejercicios de rutinas ajenas? → A: Solo leer (visualizar). El admin no puede agregar, editar ni eliminar ejercicios individuales de rutinas ajenas. La eliminación de ejercicios ajenos solo ocurre como efecto de eliminar la rutina completa desde spec 005.
- Q: ¿Cómo se asigna el campo `orden` y qué pasa con duplicados? → A: El usuario lo ingresa manualmente como número opcional. Si hay duplicados, se desempata por fecha de creación. Sin drag & drop en Fase 1.
- Q: ¿El campo `peso` acepta valores decimales? → A: Sí. El peso se almacena como número decimal (float, ≥ 0). Valores como 12.5 kg son válidos.
- Q: ¿Dónde se visualizan los ejercicios? → A: Directamente en la tarjeta de rutina en `/rutinas` como sub-módulos colapsables, sin necesidad de navegar a `/rutinas/:id`. Cada ejercicio muestra nombre, peso y repeticiones como campos separados. La página de detalle `/rutinas/:id` sigue existiendo para edición.

---

## User Scenarios & Testing

### User Story 1 — Agregar un ejercicio a una rutina (Prioridad: P1)

Como **usuario logueado**, quiero agregar ejercicios a mis rutinas con nombre,
peso y repeticiones para registrar mi entrenamiento.

**Test independiente**: Agregar un ejercicio con todos los campos obligatorios
válidos y verificar que aparece en la lista de ejercicios de la rutina.

**Escenarios de aceptación**:

1. **Dado** que tengo una rutina y estoy viendo su detalle,
   **cuando** agrego un ejercicio con nombre, peso (≥ 0) y repeticiones (> 0)
   válidos,
   **entonces** el ejercicio queda guardado y aparece en la lista de la rutina.

2. **Dado** que intento guardar un ejercicio,
   **cuando** el nombre está vacío,
   **entonces** el sistema rechaza el guardado con mensaje de error.

3. **Dado** que intento guardar un ejercicio,
   **cuando** el peso es un número negativo,
   **entonces** el sistema rechaza el guardado con mensaje de error,
   tanto en el formulario como por las reglas del servicio de persistencia.

4. **Dado** que intento guardar un ejercicio,
   **cuando** las repeticiones son 0 o un número negativo,
   **entonces** el sistema rechaza el guardado con mensaje de error,
   tanto en el formulario como por las reglas del servicio de persistencia.

5. **Dado** que agrego un ejercicio con series y/u orden (campos opcionales),
   **cuando** guardo el ejercicio,
   **entonces** esos datos quedan registrados junto con los obligatorios.

6. **Dado** que agrego un ejercicio sin completar series ni orden,
   **cuando** guardo el ejercicio,
   **entonces** el ejercicio se crea correctamente sin esos campos.

---

### User Story 2 — Editar un ejercicio (Prioridad: P2)

Como **usuario logueado**, quiero editar el peso, repeticiones u otros datos
de un ejercicio existente cuando progreso en mi entrenamiento.

**Test independiente**: Editar el peso de un ejercicio y verificar que el
nuevo valor persiste correctamente en el servicio de persistencia.

**Escenarios de aceptación**:

1. **Dado** que tengo un ejercicio en una rutina,
   **cuando** edito su peso con un valor válido (≥ 0) y guardo,
   **entonces** el nuevo peso queda guardado y se refleja en la vista.

2. **Dado** que edito las repeticiones de un ejercicio,
   **cuando** ingreso un valor válido (entero > 0) y guardo,
   **entonces** el cambio persiste correctamente.

3. **Dado** que intento editar un ejercicio,
   **cuando** ingreso un peso negativo o repeticiones ≤ 0,
   **entonces** el sistema rechaza el guardado con el mismo mensaje de error
   que en la creación.

4. **Dado** que intento editar un ejercicio,
   **cuando** borro el nombre,
   **entonces** el sistema rechaza el guardado con mensaje de error.

---

### User Story 3 — Eliminar un ejercicio (Prioridad: P2)

Como **usuario logueado**, quiero eliminar ejercicios individuales de una rutina
sin borrar la rutina completa.

**Test independiente**: Eliminar un ejercicio de una rutina con varios ejercicios
y verificar que la rutina permanece con el resto de los ejercicios intactos.

**Escenarios de aceptación**:

1. **Dado** que tengo varios ejercicios en una rutina,
   **cuando** selecciono eliminar un ejercicio específico,
   **entonces** el sistema solicita confirmación antes de proceder.

2. **Dado** que confirmo la eliminación de un ejercicio,
   **cuando** la operación finaliza,
   **entonces** ese ejercicio desaparece de la rutina pero la rutina y el
   resto de los ejercicios permanecen sin cambios.

3. **Dado** que cancelo la confirmación de eliminación,
   **cuando** el diálogo se cierra,
   **entonces** el ejercicio permanece sin cambios.

---

### Casos borde

- ¿Qué pasa si se intenta guardar peso con decimales? → Se acepta (ej. 12.5 kg).
  El valor debe ser ≥ 0.
- ¿Qué pasa si el peso es 0? → Es válido (ej. ejercicio sin peso adicional,
  solo con el peso corporal).
- ¿Qué pasa si se pierde la conexión durante el guardado? → El ejercicio no
  queda en estado inconsistente; se muestra error y se puede reintentar.
- ¿Qué pasa si el nombre del ejercicio tiene solo espacios? → Se trata como
  nombre vacío y el sistema rechaza el guardado.
- ¿Qué pasa si dos ejercicios tienen el mismo valor de `orden`? → Se muestran
  ambos; el desempate es por fecha de creación (el creado primero aparece antes).

---

## Requirements

### Requisitos funcionales

- **FR-001**: Los usuarios DEBEN poder agregar ejercicios a sus propias rutinas.
- **FR-002**: Cada ejercicio DEBE tener: nombre (obligatorio, no vacío),
  peso en kg (obligatorio, número decimal ≥ 0; acepta valores como 12.5),
  repeticiones (obligatorio, entero > 0).
- **FR-003**: Cada ejercicio PUEDE tener: series (entero positivo, opcional)
  y orden (número entero positivo, opcional, ingresado manualmente por el
  usuario). Si dos ejercicios tienen el mismo valor de orden, se desempatan
  por fecha de creación ascendente.
- **FR-004**: El sistema DEBE rechazar el guardado de ejercicios con nombre
  vacío, peso negativo o repeticiones ≤ 0; validado tanto en el frontend como
  en las reglas del servicio de persistencia.
- **FR-005**: Los usuarios DEBEN poder editar cualquier campo de un ejercicio
  existente de sus propias rutinas.
- **FR-006**: Los usuarios DEBEN poder eliminar ejercicios individuales, previo
  diálogo de confirmación.
- **FR-007**: La eliminación de un ejercicio NO DEBE afectar la rutina ni los
  demás ejercicios de la misma.
- **FR-008**: Un usuario NO DEBE poder agregar, editar ni eliminar ejercicios
  en rutinas de otros usuarios; las reglas del servicio de persistencia son
  la fuente de verdad. El admin tiene permiso de **lectura** sobre ejercicios
  de rutinas ajenas, pero NO puede agregar, editar ni eliminarlos
  individualmente.

### Entidades clave

- **Ejercicio**: nombre (obligatorio, no vacío), peso (número decimal ≥ 0,
  obligatorio; acepta decimales como 12.5), repeticiones (entero > 0,
  obligatorio), series (entero positivo, opcional), orden (número, opcional).
  Relación: pertenece a una Rutina.

---

## Success Criteria

- **SC-001**: Un usuario puede agregar un ejercicio completo en menos de
  1 minuto.
- **SC-002**: El 100 % de los intentos de guardar un ejercicio con peso negativo
  o repeticiones ≤ 0 son rechazados tanto en el frontend como por las reglas
  del servicio de persistencia.
- **SC-003**: Ningún ejercicio con nombre vacío puede persistirse en el sistema.
- **SC-004**: La eliminación de un ejercicio no afecta ningún otro dato de la
  rutina.

---

## Assumptions

- El peso se almacena como número decimal (permite medios kilos, ej. 12.5).
- El valor 0 para el peso es válido (ejercicios de peso corporal).
- No hay límite en la cantidad de ejercicios por rutina para esta versión.
- El campo `orden` es ingresado manualmente por el usuario como número entero
  positivo opcional. Si no se especifica, el ejercicio aparece al final del
  listado ordenado por fecha de creación. En caso de duplicados de `orden`,
  el desempate es por fecha de creación ascendente. No hay drag & drop en Fase 1.
- La eliminación de ejercicios es permanente (sin papelera).

---

## Constitution Constraints *(no negociables)*

- Estructura de datos: `usuarios/{uid}/rutinas/{rutinaId}/ejercicios/{ejercicioId}`
  en Firestore.
- Las reglas de Firestore DEBEN validar: `peso >= 0`, `repeticiones > 0`,
  `nombre` no vacío. Estas validaciones son obligatorias en el servicio de
  persistencia, no solo en el frontend.
- Ownership validado por `uid` en la ruta del documento; deny-by-default.
