# Security Checklist: Registro de usuarios

**Purpose**: Validar la calidad y completitud de los requisitos de seguridad, integridad de datos y manejo de errores definidos en la spec de registro.
**Created**: 2026-07-06
**Feature**: [spec.md](../spec.md)

---

## Completitud de Requisitos

- [ ] CHK001 — ¿El mínimo de caracteres de contraseña está especificado con un número exacto? [Completeness, Gap — Spec §US2 escenario 2]
- [ ] CHK002 — ¿Los campos exactos escritos en `usuarios/{uid}` (email, rol, fechaAlta, ¿uid?) están exhaustivamente listados con su tipo y valor inicial? [Completeness, Spec §US1 escenario 2]
- [ ] CHK003 — ¿El formato de `fechaAlta` está especificado (timestamp del servidor, ISO string, etc.)? [Completeness, Gap — Spec §US1 escenario 2]
- [ ] CHK004 — ¿El número exacto de reintentos automáticos para la escritura Firestore fallida está especificado? "1-2 intentos" es ambiguo. [Completeness, Spec §Clarifications]
- [ ] CHK005 — ¿Están definidos los requisitos para el caso en que los reintentos automáticos también fallen (qué datos persisten, qué se limpia)? [Completeness, Spec §Clarifications / US3]
- [ ] CHK006 — ¿Están especificados los campos del formulario de registro (¿solo email + contraseña + confirmación, o también nombre/apellido)? [Completeness, Gap]

## Claridad de Requisitos

- [ ] CHK007 — ¿"Mensaje de error claro" para email ya registrado (US2 escenario 4) está definido sin revelar la existencia de la cuenta? ¿El texto exacto o criterio de oscuridad está documentado? [Clarity, Spec §US2 escenario 4]
- [ ] CHK008 — ¿"Mensaje de error genérico" para fallos de red (US2 escenario 5) está diferenciado del error de email duplicado? [Clarity, Spec §US2 escenario 5]
- [ ] CHK009 — ¿"Reintenta el login para completar el alta" está especificado como instrucción visible al usuario o como comportamiento silencioso? [Clarity, Spec §Clarifications]
- [ ] CHK010 — ¿La frase "las tres acciones ocurren en secuencia desde el cliente" define qué pasa si la sesión se pierde entre la acción 2 y la 3? [Clarity, Spec §US1 escenario 2]

## Consistencia de Requisitos

- [ ] CHK011 — ¿El flujo de reparación del documento Firestore en registro (spec 003 FR-009) es consistente con el flujo de reparación en login (spec 004 FR-009)? [Consistency — cross-spec 003/004]
- [ ] CHK012 — ¿El rol "usuario" forzado en el registro es consistente con las reglas Firestore que impiden que el cliente escriba un rol distinto (spec 003 FR-005)? [Consistency, Spec §FR-003/FR-005]

## Cobertura de Escenarios

- [ ] CHK013 — ¿Está cubierto el escenario de registro con contraseña que cumple longitud mínima pero es extremadamente común (ej. "12345678")? ¿Se acepta o se rechaza? [Coverage, Edge Case, Gap]
- [ ] CHK014 — ¿Está definido el comportamiento cuando el servicio de Auth está temporalmente no disponible (distinto de un error de red del cliente)? [Coverage, Exception Flow, Gap]
- [ ] CHK015 — ¿Está cubierto el caso de doble envío del formulario (usuario hace clic en "Registrarse" dos veces rápido)? [Coverage, Edge Case, Gap]
- [ ] CHK016 — ¿Está definido qué pasa con la cuenta de Auth ya creada si el usuario cierra el navegador entre el paso 1 (Auth) y el paso 2 (Firestore)? [Coverage, Recovery Flow, Gap]

## Requisitos de Seguridad

- [ ] CHK017 — ¿Está documentado que el campo `rol` del formulario no existe / es ignorado por el servidor? ¿Las reglas Firestore lo validan explícitamente? [Security, Spec §US1 escenario 3 / FR-005]
- [ ] CHK018 — ¿Está especificado que la contraseña no se almacena en Firestore ni en ningún estado del cliente más allá del formulario? [Security, Gap]
- [ ] CHK019 — ¿Los requisitos de la pantalla de registro incluyen la ausencia de información de depuración sensible en mensajes de error visibles al usuario? [Security, Gap]

## Requisitos No Funcionales

- [ ] CHK020 — ¿Está especificado un tiempo máximo de respuesta para el flujo de registro completo (Auth + Firestore write)? [Non-Functional, Gap]
- [ ] CHK021 — ¿Hay requisitos de accesibilidad para el formulario de registro (labels, foco, ARIA)? [Non-Functional, Gap]

## Notas

Dominio: Seguridad e integridad de datos del flujo de registro.
Profundidad: Estándar.
Audiencia: Revisor de PR / security reviewer.
Foco principal: mínimo de contraseña sin especificar, campos exactos de Firestore,
número de reintentos ambiguo, y cobertura del caso de fallo entre Auth y Firestore.
