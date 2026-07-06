# Contract: Formulario de registro

**Feature**: [spec.md](../spec.md) | **Date**: 2026-07-06

## Campos del formulario

| Campo              | Tipo  | Requerido | Validación en cliente |
|--------------------|-------|-----------|-----------------------|
| email              | email | sí        | Formato email válido (antes de enviar) |
| contraseña         | password | sí     | Mínimo 6 caracteres (antes de enviar) |
| confirmar contraseña | password | sí  | Debe coincidir con `contraseña` (antes de enviar) |

## Campos que NO existen en el formulario

- `rol` — nunca enviado desde el formulario; asignado por las reglas Firestore.
- `fechaAlta` — asignado con `serverTimestamp()` en el cliente al escribir el documento.

## Mensajes de error

| Caso | Mensaje (criterio) |
|------|--------------------|
| Email con formato inválido | Error de formato; visible inline sin enviar |
| Contraseña < 6 caracteres | Error de longitud mínima; visible inline sin enviar |
| Contraseña y confirmación no coinciden | Error de coincidencia; visible inline sin enviar |
| Email ya registrado | Mensaje genérico de error; NO revela si la cuenta existe |
| Error de red / servicio | Mensaje genérico de error de servicio; formulario disponible para reintentar |
