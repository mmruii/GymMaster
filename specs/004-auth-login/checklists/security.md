# Security Checklist: Login y gestión de sesión

**Purpose**: Validar la calidad y completitud de los requisitos de seguridad, gestión de sesión y protección de rutas definidos en la spec de login.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿Está especificada la persistencia de sesión: si cerrar la pestaña, el navegador o apagar el equipo cierra la sesión automáticamente? [Completeness, Gap]
- [ ] CHK002 — ¿El listado completo de rutas protegidas (que requieren autenticación) está documentado, o solo se menciona el concepto general de route guard? [Completeness, Gap — Spec §FR-007]
- [ ] CHK003 — ¿Las rutas que requieren rol "admin" (vs solo autenticación) están diferenciadas en los requisitos? [Completeness, Gap — Spec §FR-007]
- [ ] CHK004 — ¿Está especificado cómo se almacena el "destino original" para la redirección post-login (URL params, sessionStorage, estado en memoria)? [Completeness, Gap — Spec §Clarifications]
- [ ] CHK005 — ¿Los campos mínimos escritos al crear el documento Firestore en el flujo de reparación (login sin doc) están documentados? [Completeness, Spec §Clarifications / US1 escenario 1]

## Claridad de Requisitos

- [ ] CHK006 — ¿"Mensaje de error genérico que no revela si el email existe" (US2 escenario 1) tiene un texto canónico o criterio objetivo de opacidad definido? [Clarity, Spec §US2 escenario 1]
- [ ] CHK007 — ¿El flujo de recuperación de contraseña especifica si el email de recuperación se envía aunque el email no exista en el sistema? [Clarity, Spec §US3 escenario 1]
- [ ] CHK008 — ¿"Destino original que intentaba acceder" está definido para rutas relativas vs absolutas, y para URLs con parámetros de query? [Clarity, Spec §Clarifications]
- [ ] CHK009 — ¿La condición de "la app verifica la existencia del documento Firestore en cada login" está especificada como bloqueante (no redirige hasta verificar) o no bloqueante? [Clarity, Spec §US1 escenario 1]

## Consistencia de Requisitos

- [ ] CHK010 — ¿El flujo de reparación del documento en login (spec 004) usa los mismos campos y valores iniciales que el flujo de creación en registro (spec 003)? [Consistency — cross-spec 003/004]
- [ ] CHK011 — ¿La redirección post-login a la ruta original es consistente con la redirección post-registro (que va directo a Home en spec 003)? ¿La diferencia está justificada? [Consistency — cross-spec 003/004]
- [ ] CHK012 — ¿El comportamiento de la route guard (FR-007) es consistente entre el guard de login y el guard de rutas admin (spec 008)? [Consistency — cross-spec 004/008]

## Cobertura de Escenarios

- [ ] CHK013 — ¿Está definido el comportamiento cuando el token de sesión expira mientras el usuario está navegando (mid-session expiry)? [Coverage, Edge Case, Gap]
- [ ] CHK014 — ¿Está cubierto el escenario de login simultáneo desde dos dispositivos/pestañas distintas? [Coverage, Edge Case, Gap]
- [ ] CHK015 — ¿El flujo de recuperación de contraseña especifica el comportamiento si el enlace de recuperación ya expiró? [Coverage, Edge Case, Spec §US3]
- [ ] CHK016 — ¿Está definido qué pasa si la creación del documento Firestore en el flujo de reparación (login) también falla? [Coverage, Exception Flow, Gap]
- [ ] CHK017 — ¿El cierre de sesión (logout) especifica si también limpia el "destino original" guardado en sesión? [Coverage, Gap — Spec §US4]

## Requisitos de Seguridad

- [ ] CHK018 — ¿Está documentado que el Custom Claim del token es la fuente de verdad para verificar el rol, no el campo `rol` del documento Firestore? [Security, Gap — consistencia con constitution]
- [ ] CHK019 — ¿Los requisitos especifican que el token no debe almacenarse manualmente (localStorage) y que Firebase SDK gestiona la sesión? [Security, Gap]
- [ ] CHK020 — ¿Está documentado el comportamiento del route guard cuando el token está expirado pero aún en memoria del SDK? [Security, Edge Case, Gap]

## Requisitos No Funcionales

- [ ] CHK021 — ¿Está especificado un tiempo máximo de respuesta para el flujo de login (auth + verificación Firestore + redirección)? [Non-Functional, Gap]
- [ ] CHK022 — ¿Hay requisitos de accesibilidad para el formulario de login y el enlace de recuperación? [Non-Functional, Gap]

## Notas

Dominio: Seguridad y gestión de sesión.
Profundidad: Estándar.
Audiencia: Revisor de PR / security reviewer.
Foco principal: persistencia de sesión sin especificar, listado de rutas protegidas incompleto,
ambigüedad en comportamiento de reparación Firestore bloqueante/no-bloqueante.
