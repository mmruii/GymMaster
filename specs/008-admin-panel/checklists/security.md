# Security Checklist: Panel de Administración

**Purpose**: Validar la calidad y completitud de los requisitos de seguridad, control de acceso, cambio de Custom Claims y gestión de usuarios del panel admin.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Está especificado el comportamiento de la Cloud Function callable cuando el caller no tiene el Custom Claim `role: "admin"` (respuesta de error, código HTTP, mensaje)? [Completeness, Gap — Spec §Assumptions / FR-006]
- [ ] CHK002 — ¿Está documentado el tiempo máximo esperado para que el Custom Claim actualizado se refleje en el token del usuario afectado (tiempo de propagación)? [Completeness, Gap — Spec §SC-004]
- [ ] CHK003 — ¿Están especificados los campos del listado de usuarios (email, rol, fechaAlta) con su fuente de datos exacta (colección `usuarios/{uid}`)? [Completeness, Spec §FR-003]
- [ ] CHK004 — ¿El criterio de ordenamiento del listado de usuarios está especificado (¿por fechaAlta, email, rol)? [Completeness, Gap — Spec §FR-003]
- [ ] CHK005 — ¿Los criterios de paginación del listado (tamaño de página, estrategia de carga) están documentados cuando el volumen es elevado? [Completeness, Spec §Casos borde]
- [ ] CHK006 — ¿Está documentado qué datos de la Cloud Function se persisten en Firestore además del Custom Claim (¿se actualiza también el campo `rol` del documento)? [Completeness, Gap — Spec §FR-006]

## Claridad de Requisitos

- [ ] CHK007 — ¿"Solo un admin existente puede modificar el campo rol" (Constitution Constraints) está especificado en términos de reglas Firestore concretas (condición en `update`)? [Clarity, Spec §Constitution Constraints]
- [ ] CHK008 — ¿"El sistema impide la operación" cuando un admin intenta cambiar su propio rol (US2 escenario 3) especifica dónde ocurre la validación: cliente, Cloud Function, Firestore rules, o los tres? [Clarity, Spec §US2 escenario 3 / FR-005]
- [ ] CHK009 — ¿"Ver rutinas" button (FR-008) especifica el comportamiento si el usuario seleccionado no tiene rutinas (¿redirige igual, muestra estado vacío en Rutinas)? [Clarity, Spec §FR-008 / US3]
- [ ] CHK010 — ¿"En su próximo refresco de token pierde acceso al panel" (Casos borde) está documentado como requisito de comportamiento esperado o solo como nota técnica? [Clarity, Spec §Casos borde]
- [ ] CHK011 — ¿SC-004 "cambio de rol se refleja en el próximo inicio de sesión" es medible y testeable sin acceso al token interno? [Clarity, Spec §SC-004]

## Consistencia de Requisitos

- [ ] CHK012 — ¿La restricción de admin sobre rutinas ajenas en el panel (US3 escenario 2: lectura + eliminar rutina completa, no editar ejercicios) es consistente con specs 005 y 006? [Consistency — cross-spec 005/006/008]
- [ ] CHK013 — ¿El flujo de "Ver rutinas" (redirección a sección Rutinas con user pre-seleccionado) es consistente con el comportamiento del selector en spec 005 (US5)? [Consistency — cross-spec 005/008]
- [ ] CHK014 — ¿El acceso al panel admin desde Home (spec 007 FR-009) y la protección del panel (spec 008 FR-001/FR-002) son consistentes en el Custom Claim requerido? [Consistency — cross-spec 007/008]

## Cobertura de Escenarios

- [ ] CHK015 — ¿Está definido el comportamiento cuando la Cloud Function callable falla (timeout, error interno) durante el cambio de rol? [Coverage, Exception Flow, Gap — Spec §US2]
- [ ] CHK016 — ¿Está cubierto el escenario en que el Custom Claim fue actualizado pero el campo `rol` en Firestore no (o viceversa), generando un estado inconsistente? [Coverage, Edge Case, Gap]
- [ ] CHK017 — ¿Está definido el comportamiento si el admin intenta acceder al panel inmediatamente después de que otro admin le quitó el rol (token aún vigente)? [Coverage, Edge Case, Spec §Casos borde]
- [ ] CHK018 — ¿El escenario de múltiples admins modificando el rol del mismo usuario simultáneamente tiene requisitos de comportamiento? [Coverage, Edge Case, Gap]
- [ ] CHK019 — ¿Está cubierto el caso de listado de usuarios vacío (plataforma sin usuarios regulares)? [Coverage, Edge Case, Gap]

## Seguridad

- [ ] CHK020 — ¿Está documentado que la Cloud Function callable valida el Custom Claim del token del caller (no el campo `rol` de Firestore) para autorizar la operación? [Security, Spec §Assumptions / FR-007]
- [ ] CHK021 — ¿Están especificadas las reglas Firestore para el listado de usuarios: solo admins pueden leer la colección `usuarios` de forma global? [Security, Spec §FR-002]
- [ ] CHK022 — ¿Está documentado que la operación de cambio de rol no puede ejecutarse directamente desde el cliente Firestore (requiere pasar por la Cloud Function)? [Security, Spec §FR-007 / Constitution Constraints]
- [ ] CHK023 — ¿Está especificado que la Cloud Function no expone información sensible del usuario afectado en la respuesta (email, otros claims)? [Security, Gap]

## Requisitos No Funcionales

- [ ] CHK024 — ¿SC-003 "el listado carga en menos de 5 segundos" especifica las condiciones de medición (volumen de datos, red)? [Measurability, Spec §SC-003]
- [ ] CHK025 — ¿Hay requisitos de accesibilidad para el panel de administración (tabla de usuarios, botones de acción)? [Non-Functional, Gap]

## Notas

Dominio: Seguridad del panel de administración y Custom Claims.
Profundidad: Estándar.
Audiencia: Security reviewer / revisor de PR / implementador backend Firebase.
Foco principal: manejo de errores de la Cloud Function callable, consistencia entre Custom Claim
y campo rol en Firestore, invariante de "al menos un admin" y trazabilidad de la fuente de verdad.
