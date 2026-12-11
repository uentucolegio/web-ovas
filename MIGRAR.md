# Migrar y crear OVAs en el formato de diapositivas

Esta guía es para cualquier persona del equipo, sepa programar o no. El trabajo pesado lo hace un agente de IA (Claude Code o Codex) siguiendo la skill del repositorio. Tú eliges qué migrar, apruebas el guion y revisas el resultado.

## Qué cambia

Los OVAs pasan de ser una página larga con scroll a **diapositivas animadas** con misiones, insignias y una evaluación al final. Hay cinco **familias**, una por tipo de materia:

| Familia | Materias | Así se ve |
|---|---|---|
| Idiomas | inglés | [`piloto/simple-present`](piloto/simple-present/) |
| Laboratorio de código | programación, bases de datos, web | [`piloto/bucles-iterativos`](piloto/bucles-iterativos/) |
| Pizarra viva | matemáticas y estadística | [`piloto/funciones`](piloto/funciones/) |
| Taller de habilidades | comunicación, emprendimiento, aprendizaje autónomo | [`piloto/lean-canvas`](piloto/lean-canvas/) |
| Sala de máquinas | nube, infraestructura, arquitectura | [`piloto/estructura-app-nube`](piloto/estructura-app-nube/) |

El OVA migrado **reemplaza al anterior en la misma carpeta**, así que los enlaces de Moodle y de GitHub Pages siguen funcionando. La versión anterior no se pierde: quedó guardada en la etiqueta `formato-anterior` del repositorio.

## Lo que necesitas (una sola vez)

1. **Git** y tu cuenta de GitHub con acceso al repositorio.
2. **Node.js 22 o más reciente** ([nodejs.org](https://nodejs.org)).
3. **Google Chrome** o Microsoft Edge (la revisión visual lo usa sin abrir ventanas).
4. **Un agente de IA**: Claude Code o Codex.
5. Clonar el repositorio y traer las etiquetas:
   ```
   git clone <url del repositorio>
   cd web-ovas
   git fetch --tags
   ```

## Migrar, paso a paso

1. **Actualiza `main`** antes de empezar: `git checkout main` y `git pull`.
2. **Abre el Asistente OVA** en la carpeta del repositorio y cuéntale qué necesitas, por ejemplo «Quiero migrar un OVA de Inglés II del segundo semestre técnico». No necesitas conocer la ruta: el asistente te ayuda a encontrar el material.
   - Claude Code: escribe `/asistente-ova`, o pide el trabajo en palabras.
   - Codex: selecciónalo en el selector de skills o escribe `$asistente-ova`.

   Es el mismo asistente en los dos: la guía vive en `.claude/skills/asistente-ova/`, y `.agents/skills/asistente-ova/` solo le dice a Codex dónde leerla. Si no aparece después de actualizar el repositorio, reinicia el agente y vuelve a abrir el proyecto.
3. **Responde el menú.** El agente te pregunta:
   - el modo: migrar, crear o revisar;
   - el alcance: un OVA, una unidad o la materia;
   - la familia. Deja la automática salvo que haya una razón fuerte; si eliges otra, anota el motivo en el PR.
4. **Aprueba el guion.** Antes de generar nada, el agente te muestra una tabla con las láminas de cada OVA: qué dice cada una y qué hace el estudiante ahí. Léela con calma. Este es el momento de pedir cambios («la misión 2 tiene que ser la actividad de la entrevista», «junta estas dos láminas»).
5. **Espera.** El agente genera el OVA, lo valida y lo revisa en computador y en celular. Corrige lo que encuentre.
6. **Revisa tú.** El agente te da la ruta de `_capturas/.../revision.html`: ábrela en el navegador y verás todas las láminas de un vistazo, con los problemas marcados en naranja. Para jugar el OVA de verdad:
   ```
   node scripts/servir.mjs
   ```
   y abre `http://localhost:8732/<ruta del OVA>/`. Prueba los descubrimientos, las misiones y la evaluación hasta el final.
7. **Pide cambios** en palabras, como a una persona («el título de la portada es muy largo», «la pregunta 3 tiene dos respuestas correctas»). Cuando estés conforme, pídele que suba la rama y abra el Pull Request.
8. **Pull Request.** El validador corre solo en GitHub. Una persona responsable revisa y fusiona.

## Crear un OVA nuevo

Igual que migrar, pero en el menú eliges «crear» y le das al agente la **guía de aprendizaje** de la unidad (el PDF o el Word). El OVA conserva de la guía:

- los objetivos;
- las actividades;
- los recursos;
- la bibliografía.

El contenido complementario y la evaluación los escribe el agente, y tú los apruebas en el guion.

## Revisar un OVA

Elige «revisar» en el menú. El agente corre las dos revisiones automáticas, mira las capturas y te entrega una lista: primero lo que bloquea y luego lo que conviene mejorar. No cambia nada hasta que se lo pidas.

## Las dos revisiones automáticas

| Comando | Qué revisa |
|---|---|
| `node scripts/validar-ova.mjs <ruta>` | el código. Revisa la ruta, las 7 secciones, los créditos y la accesibilidad; que no cargue nada de internet ni queden textos de la plantilla (`[[…]]`); la ficha `ova.json` y que cada pregunta mida un objetivo. Es el mismo que corre en GitHub |
| `node scripts/revisar-ova.mjs <ruta>` | lo que se ve. Revisa cada lámina en computador y en celular: errores de JavaScript, contenido que se sale, scroll de lado en el celular, notas pegadas e íconos rotos. Deja capturas en `_capturas/` (no se suben al repositorio) |

Las dos aceptan la carpeta de un OVA, de una unidad o de una materia.

## Preguntas frecuentes

**¿Cómo veo el OVA anterior?** Con `git show formato-anterior:<ruta>/index.html`, o en GitHub: cambia la rama por la etiqueta `formato-anterior` y navega a la carpeta.

**Dos personas migran materias distintas al mismo tiempo, ¿chocan?** Casi nunca: cada una trabaja en su rama y en sus carpetas. El único archivo compartido que puede cambiar es `comun/iconos.js`, si alguien agrega íconos. Si choca al fusionar, no se edita a mano: se vuelve a generar (las instrucciones están en `comun/construir-iconos.mjs`).

**¿Puedo cambiar el estilo de una familia?** No dentro de una migración. Los cambios a `comun/` (motor, estilos y librerías) afectan a todos los OVAs y van en un PR aparte, revisado con más cuidado.

**El validador dice que quedan textos `[[…]]`.** Son partes de la plantilla que el agente no llenó. Pídele que las complete.

**La revisión visual dice que algo «se sale de la lámina».** Hay más contenido del que cabe en la pantalla. La solución es dividirlo en dos láminas, no achicar la letra.
