# Instrucciones para agentes de IA

Este repositorio guarda los OVAs (Objetos Virtuales de Aprendizaje) de CINTIA, Universidad de Córdoba. Las personas que trabajan aquí escriben en español; responde siempre en español, sin jerga técnica innecesaria.

## Migrar, crear o revisar un OVA

Si te piden migrar un OVA al formato nuevo, crear uno o revisar uno de diapositivas, usa el **Asistente OVA**: **lee y sigue [`.claude/skills/asistente-ova/SKILL.md`](.claude/skills/asistente-ova/SKILL.md)** y sus referencias en `.claude/skills/asistente-ova/referencia/`. Es la misma guía que abre Claude Code con `/asistente-ova` y Codex con `$asistente-ova` (su entrada está en `.agents/skills/asistente-ova/`). Empieza por el menú inicial (modo, alcance, familia y fuente) y respeta el punto de control: muestra el guion de láminas y espera el visto bueno antes de generar.

## Los dos formatos

| | Formato anterior | Formato nuevo |
|---|---|---|
| Qué es | una página con scroll y Tailwind horneado (`tailwind.css`) | diapositivas con Reveal.js, una de cinco familias |
| Cómo se reconoce | `index.html` + `tailwind.css` | `index.html` carga `comun/motor.js`, y hay `ova.js` y `ova.json` |
| Reglas | `CONTRIBUTING.md` y `context.md` | la skill de arriba y `MIGRAR.md` |
| Plantilla | `_template/` | `_plantillas/<familia>/` |

La versión anterior de un OVA migrado se recupera con `git show formato-anterior:<ruta>/index.html`.

## Reglas que no cambian

- Ruta de 5 niveles: `tecnico|tecnologo/semestre-N/materia/unidad-N/ova/`. Migrar no cambia la ruta.
- Las 7 secciones, en orden: `introduccion`, `objetivos`, `contenido`, `actividades`, `evaluacion`, `recursos` y `bibliografia`.
- Créditos de CINTIA y la Universidad de Córdoba una sola vez, y `elens.js` al final del `<body>`.
- Nada desde un CDN. Las librerías del formato nuevo están en `comun/vendor/`.
- Antes de terminar: `node scripts/validar-ova.mjs <ruta>`, y en el formato nuevo también `node scripts/revisar-ova.mjs <ruta>`.
- No se trabaja sobre `main`: todo va por rama y Pull Request, que revisa una persona responsable. No hagas push ni abras PR sin que te lo pidan.
