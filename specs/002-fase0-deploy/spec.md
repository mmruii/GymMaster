# Especificación: Validación de deploy mínimo (Fase 0)

**Carpeta**: `002-fase0-deploy`
**Feature Branch**: `001-gimnasio-web`
**Creado**: 2026-07-06
**Estado**: Draft
**Fase**: 0 — Prerequisito de infraestructura
**Prioridad**: P0 — Debe completarse antes de cualquier feature de Fase 1

## Resumen

Antes de desarrollar cualquier funcionalidad, se crea y despliega una versión
mínima de la aplicación para validar que toda la cadena de infraestructura
funciona de punta a punta: compilación local, variables de entorno, conexión al
servicio de backend, permisos del proyecto y hosting público.

---

## Clarifications

### Session 2026-07-06

- Q: ¿Qué significa "conexión exitosa" al servicio de backend en FR-005? → A: Se realiza una lectura real a Firestore (documento de prueba) y se muestra "OK" si responde; si falla, se muestra el error.
- Q: ¿El workflow de GitHub Actions es parte de Fase 0? → A: No. Fase 0 se valida con deploy manual. GitHub Actions pertenece a la etapa avanzada, posterior a Fase 1.
- Q: ¿Cuáles son las versiones mínimas del entorno de desarrollo requeridas? → A: Node.js 20 LTS + Firebase CLI más reciente (`npm install -g firebase-tools`).
- Q: ¿Qué ocurre si Firestore no responde (timeout)? → A: La app aplica un timeout de 5 segundos; si Firestore no responde en ese tiempo, muestra "No se pudo conectar con Firestore (timeout de 5 segundos)".
- Q: ¿Cuáles son los navegadores mínimos soportados? → A: Navegadores modernos de los últimos 2 años (Chrome, Firefox, Edge, Safari — sin IE). Build target: `es2020`.

---

## User Scenarios & Testing

### User Story 1 — Deploy mínimo validado (Prioridad: P0)

Como **equipo de desarrollo**, necesito desplegar una versión mínima que
confirme que la cadena de infraestructura funciona correctamente, antes de
invertir tiempo en lógica de negocio.

**Por qué esta prioridad**: Los problemas de infraestructura son los más costosos
de descubrir tarde. Validarlos en una página trivial ahorra tiempo y frustraciones
futuras.

**Test independiente**: Abrir la URL pública del hosting y verificar que muestra
el mensaje de validación sin errores en consola.

**Escenarios de aceptación**:

1. **Dado** que el proyecto está inicializado con sus dependencias instaladas,
   **cuando** se ejecuta el comando de compilación local,
   **entonces** el proceso termina sin errores y genera los archivos de
   distribución listos para deploy.

2. **Dado** que el proyecto compila sin errores,
   **cuando** se ejecuta el comando de deploy,
   **entonces** el sitio queda accesible en la URL pública de hosting asignada.

3. **Dado** que el sitio está desplegado,
   **cuando** un visitante abre la URL en un navegador,
   **entonces** ve la página de validación (mensaje tipo "Gimnasio Web — Deploy OK")
   sin ningún error visible en la consola del navegador.

4. **Dado** que las variables de entorno del servicio de backend están configuradas
   en el archivo `.env` local,
   **cuando** la página carga,
   **entonces** la app realiza una lectura real a un documento de prueba en
   Firestore y muestra "Conexión OK" si responde correctamente, o el mensaje
   de error específico si falla (sin exponer las credenciales en ningún caso).

5. **Dado** que las variables de entorno son sensibles,
   **cuando** se revisan todos los archivos del repositorio git,
   **entonces** no existe ninguna credencial ni clave hardcodeada;
   solo el archivo `.env.example` sin valores reales.

6. **Dado** que el archivo `.env` contiene las variables reales,
   **cuando** se verifica el `.gitignore`,
   **entonces** el archivo `.env` está excluido del seguimiento de git.

---

### Casos borde

- ¿Qué pasa si las variables de entorno no están configuradas al iniciar
  localmente? → La aplicación muestra un mensaje claro de configuración
  faltante, no un error críptico de runtime.
- ¿Qué pasa si el proyecto de hosting no tiene los permisos correctos? →
  El deploy falla con un mensaje de error descriptivo; el sitio no queda
  en estado inconsistente.
- ¿Qué pasa si la lectura a Firestore falla (credenciales incorrectas, sin
  permisos, sin conexión)? → La página muestra el mensaje de error del
  servicio en lugar de "Conexión OK"; el resto de la página sigue cargando.

---

## Requirements

### Requisitos funcionales

- **FR-001**: La aplicación DEBE compilar localmente sin errores ni advertencias
  bloqueantes.
- **FR-002**: La aplicación DEBE desplegarse al servicio de hosting y ser
  accesible públicamente mediante una URL.
- **FR-003**: La página desplegada DEBE mostrar un mensaje de confirmación visible
  que indique que el deploy fue exitoso.
- **FR-004**: La conexión al servicio de backend DEBE inicializarse usando
  exclusivamente variables de entorno; ningún valor de configuración puede estar
  escrito directamente en el código.
- **FR-005**: La página DEBE realizar una lectura real a un documento de prueba
  en Firestore y mostrar "Conexión OK" si la respuesta es exitosa, o el mensaje
  de error del servicio si falla. Las credenciales NO DEBEN exponerse en ningún
  caso en la interfaz.
- **FR-006**: DEBE existir un archivo `.env.example` en el repositorio con los
  nombres de todas las variables requeridas y sin valores reales.
- **FR-007**: El archivo `.env` con valores reales DEBE estar incluido en
  `.gitignore` y nunca versionado.

### Restricciones

- Sin autenticación, sin ABM, sin reglas de negocio, sin diseño visual definitivo.
- El alcance se limita a una única página estática con el mensaje de validación
  y el indicador de conexión.
- **GitHub Actions está fuera del alcance de Fase 0.** El deploy de validación
  se ejecuta manualmente. CI/CD se implementa en la etapa avanzada, posterior
  a la finalización de Fase 1.

---

## Success Criteria

- **SC-001**: El comando de compilación local termina en menos de 2 minutos sin
  errores.
- **SC-002**: La URL pública del hosting es accesible en menos de 5 segundos
  en una conexión estándar.
- **SC-003**: La página cargada no muestra ningún error en la consola del
  navegador y muestra "Conexión OK" cuando las credenciales de Firestore son
  válidas y el documento de prueba es legible.
- **SC-004**: El 100 % de las credenciales y configuraciones sensibles están en
  variables de entorno; ninguna aparece en el historial de git.

---

## Assumptions

- Se cuenta con un proyecto en el servicio de backend ya creado y con los
  permisos necesarios para hacer deploy desde la máquina de desarrollo.
- Las credenciales del servicio de backend son provistas por el equipo fuera
  de este documento.
- El entorno local tiene Node.js y las herramientas de CLI del servicio de
  hosting instaladas.

---

## Constitution Constraints *(no negociables)*

- Stack: React + SDK del servicio de backend. Sin backend intermedio propio.
- Cero hardcodeo: toda configuración del servicio va en `.env` (ignorado en git).
- `.env.example` actualizado con todas las variables necesarias.
- Esta Fase 0 DEBE completarse y validarse antes de iniciar cualquier feature
  de Fase 1.
- GitHub Actions NO es parte de Fase 0; su ausencia no bloquea la validación
  de esta fase. CI/CD se implementa en la etapa avanzada (post Fase 1),
  según la constitución v1.0.0.
