# Checklist de calidad: Home / Dashboard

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
- [x] Todos los escenarios de aceptación están definidos
- [x] Los casos borde están identificados (0 rutinas, error de carga)
- [x] El alcance está claramente delimitado (solo resumen, no lista completa)
- [x] Las dependencias y supuestos están identificados

## Preparación de la feature

- [x] Todos los requisitos funcionales tienen criterios de aceptación claros
- [x] Las user stories cubren: dashboard de usuario y contenido diferenciado por rol
- [x] La feature cumple los resultados medibles definidos
- [x] Sin detalles de implementación en la especificación

## Notas

Todos los ítems pasan. Lista para `/speckit.plan`.

**Sesión de clarificaciones 2026-07-06** (2 preguntas respondidas):
- Datos del resumen para admin: estadísticas globales (total usuarios + total rutinas). El admin no tiene rutinas propias. Home diferencia completamente el contenido entre ambos roles (FR-001 a FR-010, US1, US2, Assumptions).
- Cambio de rol — cuándo se refleja: solo tras nuevo login o refresco automático del token (~1 hora); sin refresco forzado (US2 escenario 5, casos borde, Assumptions).
- Impacto propagado a spec 005: selector de rutinas del admin no defaultea a rutinas propias (US Story 5 escenario 1).

**Dependencia**: Requiere `003-auth-register`, `004-auth-login` y `005-rutinas`
completadas para mostrar datos significativos.
