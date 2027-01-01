# umh3654 · Emergencias médicas hospitalarias

Seis laboratorios interactivos y un simulacro de examen para la asignatura 3654 del Máster Universitario en Medicina de Urgencias-Emergencias (UMH). Un solo fichero (`index.html`) que funciona en el navegador, sin cuenta y sin clave de IA. En español, inglés y portugués.

**Usar la app:** https://campusia-mastermedurgencias.github.io/umh3654/

> **Para aprender, no para atender.** Los casos son ficticios y las reglas, simplificaciones docentes. No sirve para decidir sobre pacientes reales ni debe contener datos de pacientes. Es una iniciativa de innovación docente, no una web oficial del máster.

## Qué hace

Cada laboratorio sigue el mismo ciclo: **predice**, **experimenta**, **explica** y **practica** con retos que genera y corrige el código. La guía solo da los títulos de sus cuatro unidades (emergencia vascular cerebral no isquémica, monitorización, códigos tiempo-dependientes y shock); el ictus isquémico y la sepsis ya tienen laboratorio en la asignatura 3650, la hipotermia en la 3649 y los perfiles del shock en la 3651.

| Laboratorio | Simulador | Fuente |
|---|---|---|
| Cefalea aguda | Regla de Ottawa de la hemorragia subaracnoidea y escala WFNS | Perry et al. (2013); Drake et al. (1988) |
| Hemorragia intracerebral | Volumen ABC/2 y puntuación ICH | Kothari et al. (1996); Hemphill et al. (2001) |
| Oxígeno | Contenido arterial y transporte de oxígeno | Fórmulas clásicas (manual de la UCI de Marino) |
| Código infarto | Angioplastia primaria, fibrinólisis o sin reperfusión de rutina | ESC 2023 (Byrne et al.) |
| Donante en asistolia | Clasificación de Maastricht modificada | Thuong et al. (2016) |
| Código politrauma | Puntuación ABC de transfusión masiva | Nunez et al. (2009) |

El **simulacro** tiene 30 preguntas de cuatro opciones, −0,25 por fallo y 0 en blanco. La guía solo dice que el examen es tipo test basado en la resolución de problemas clínicos, junto con prácticas obligatorias y evaluación continuada; no da pesos ni penalización, así que estas reglas son una propuesta de la app. No es el examen oficial ni usa sus preguntas.

## Contenido y revisión

La guía de la UMH (curso 2026-27) no publica resultados de aprendizaje. La app usa como tales, copiados literalmente, sus dos objetivos y dos de sus competencias específicas. **Temas, casos, retos, pistas y textos son propuestas pendientes de revisión por el profesorado.** El panel del profesorado permite descargar `labs.json`, corregirlo y volver a cargarlo.

## IA y privacidad

La IA es opcional. Con la clave del estudiante se activa un tutor socrático inspirado en Kestin et al. (2025, doi:10.1038/s41598-025-97652-6); el código elimina las frases que revelan la respuesta. Todo se guarda en el navegador. Solo con el tutor sale hacia el proveedor el reto y lo que se escribe, con los datos personales enmascarados y tras un aviso.

## Límites

- Las decisiones son simplificaciones de guías y escalas publicadas; no sustituyen a los protocolos del servicio.
- La puntuación ICH es pronóstica de grupo y no debe usarse sola para limitar el tratamiento.
- El laboratorio de donación no reproduce el protocolo de la ONT ni del hospital.
- La app no da dosis.
- No se ha probado con estudiantes ni con claves de IA reales.

## Desarrollo

```bash
python3 build.py
node tests/nucleo_test.cjs && node tests/retos_test.cjs
python3 tests/smoke_test.py      # necesita Playwright; axe-core opcional
```

## Autoría

- Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Universidad Miguel Hernández de Elche
- Francisco Javier Fernández Sánchez ([0000-0001-7013-2189](https://orcid.org/0000-0001-7013-2189)), Universidad Miguel Hernández de Elche
- Marta González Lorenzo (ORCID pendiente), Universidad Miguel Hernández de Elche
- Francisca López Sánchez (ORCID pendiente), Universidad Miguel Hernández de Elche
- Ricardo Serrano García (ORCID pendiente), Universidad Miguel Hernández de Elche
- Alberto Cordero Fort ([0000-0003-0000-7109](https://orcid.org/0000-0003-0000-7109)), Universidad Miguel Hernández de Elche
- Eva María de Miguel Balsa (ORCID pendiente), Universidad Miguel Hernández de Elche
- Raimundo Vicente Miralles ([0000-0002-6766-3103](https://orcid.org/0000-0002-6766-3103)), Universidad Miguel Hernández de Elche (profesorado externo)
- Juan Manuel Caturla Such (ORCID pendiente), Universidad Miguel Hernández de Elche (profesorado externo)
- Pascual Marco Vera ([0000-0002-3412-7566](https://orcid.org/0000-0002-3412-7566)), Universidad Miguel Hernández de Elche (profesorado externo)

## Investigación

La app no produce por sí sola evidencia publicable. Para publicar resultados hacen falta la aprobación del OEP de la UMH, consentimiento informado y, idealmente, un prerregistro en OSF.

## Licencia

MIT. Véase `LICENSE`.
