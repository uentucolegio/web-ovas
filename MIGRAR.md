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

   Al migrar, el agente mira cada imagen del OVA anterior y en el guion te dice qué hará con ella: usarla en una lámina, rehacerla como parte interactiva o borrarla porque es decorativa.
4. **Aprueba el guion.** Antes de generar nada, el agente te muestra una tabla con las láminas de cada OVA: qué dice cada una y qué hace el estudiante ahí. Léela con calma. Este es el momento de pedir cambios («la misión 2 tiene que ser la actividad de la entrevista», «junta estas dos láminas»).
5. **Espera.** El agente genera el OVA, lo valida y lo revisa en computador y en celular. Corrige lo que encuentre.
6. **Revisa tú.** El agente te da la ruta de `_capturas/.../revision.html`: ábrela en el navegador y verás todas las láminas de un vistazo, con los problemas marcados en naranja. Para jugar el OVA de verdad:
   ```
   node scripts/servir.mjs
   ```
   y abre `http://localhost:8732/<ruta del OVA>/`. Prueba los descubrimientos, las misiones y la evaluación hasta el final.
7. **Pide cambios** en palabras, como a una persona («el título de la portada es muy largo», «la pregunta 3 tiene dos respuestas correctas»).
8. **Entrégalo para revisión.** Cuando estés conforme, el agente te pregunta si lo sube. Si dices que sí, sube tu rama y te da tres cosas: un enlace, el texto del Pull Request listo para copiar y los pasos. Abre el enlace, pega el texto y pulsa «Create pull request». El validador corre solo en GitHub, y una persona responsable revisa y fusiona.

## Crear un OVA nuevo

### Qué tener a mano

- **La guía de aprendizaje de la unidad** (obligatoria), en PDF o Word. Sin guía no se crea un OVA.
- **Material adicional** (opcional): una presentación del docente, notas, ejemplos propios o imágenes que quieras usar.

Para entregárselos al agente, adjúntalos en el chat o déjalos en la carpeta `_fuentes/` del repositorio. Esa carpeta no se sube a GitHub. Si el agente no logra leer un Word o un PowerPoint, te pedirá que lo guardes como PDF.

### Cómo va

1. **Dónde va el OVA.** El agente te pregunta, una cosa a la vez, el programa, el semestre, la materia, la unidad y el nombre del tema. Te muestra las opciones que ya existen, así que no necesitas saber cómo se llaman las carpetas. Al final te muestra la ruta que armó para que la confirmes.
2. **La guía y el material.** Se los entregas como dice arriba.
3. **La ficha de la guía.** Antes de proponer láminas, el agente te muestra lo que entendió de la guía: los objetivos, las actividades, los recursos, la bibliografía y las imágenes. También te señala lo que falta o está incompleto. Revísala con cuidado: si algo está mal aquí, todo el OVA sale mal.
4. **El guion.** Igual que al migrar: lo apruebas antes de que se genere nada.
5. **Desde aquí, igual que migrar**: el agente genera, valida y revisa, tú lo pruebas y pides cambios, y al final te ayuda a entregarlo para revisión.

El OVA conserva de la guía los objetivos, las actividades, los recursos y la bibliografía. El contenido complementario y la evaluación los escribe el agente, apoyándose en tu material adicional, y tú los apruebas en el guion. El agente nunca descarga imágenes de internet: solo usa las de la guía, las de tu material y los QR de los recursos.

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

**El validador dice que hay imágenes pesadas o que sobran.** Las que sobran son del formato anterior y el OVA ya no las usa: se borran. Las pesadas tardan en cargar en el celular; pídele al agente que las reduzca, o ejecuta `node scripts/reducir-imagenes.mjs <ruta del OVA>`. Las deja en WebP y corrige los nombres en el OVA.

**La revisión visual dice que algo «se sale de la lámina».** Hay más contenido del que cabe en la pantalla. La solución es dividirlo en dos láminas, no achicar la letra.
