# Checklist de calidad: ABM de Rutinas

**Propósito**: Validar completitud de la spec antes de planificar
**Creado**: 2026-07-06
**Feature**: [spec.md](../spec.md)

## Calidad de contenido

- [x] Sin detalles de implementación (lenguajes, frameworks, APIs)
- [x] Centrado en valor para el usuario y necesidades del negocio
- [x] Escrito de forma comprensible para stakeholders no técnicos
- [x] Todas las secciones obligatorias completadas

## Completitud de requisitos

- [x] Sin marcadores `[NEEDS CLARIFICATION]` pendientes
- [x] Los requisitos son verificables y no ambiguos
- [x] Los criterios de éxito son medibles
- [x] Los criterios de éxito son independientes de la tecnología
- [x] Todos los escenarios de aceptación están definidos (crear, listar, editar, eliminar)
- [x] Los casos borde están identificados
- [x] El alcance está claramente delimitado
- [x] Las dependencias y supuestos están identificados

## Preparación de la feature

- [x] Todos los requisitos funcionales tienen criterios de aceptación claros
- [x] Las user stories cubren: crear, listar, editar, eliminar y acceso admin
- [x] La feature cumple los resultados medibles definidos
- [x] Sin detalles de implementación en la especificación

## Notas

Todos los ítems pasan. Lista para `/speckit.plan`.

**Sesión de clarificaciones 2026-07-06** (2 preguntas respondidas):
- `fechaModificacion`: se actualiza ante cualquier cambio en rutina o ejercicios (FR-005, US3 escenario 3).
- Permisos admin sobre rutinas ajenas: lectura + eliminación de rutina completa permitidas; edición denegada. Corrección posterior (coherencia con spec 006): admin no elimina ejercicios individuales ajenos, solo la rutina completa (FR-009, US5 escenarios 2-3, Constitution Constraints).

**Dependencia**: Requiere `003-auth-register` y `004-auth-login` completadas.
**Feature hija**: `006-ejercicios` depende de esta feature.
