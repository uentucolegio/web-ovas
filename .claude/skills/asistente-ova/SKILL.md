---
name: asistente-ova
description: Asistente OVA. Migra OVAs del formato anterior (página con scroll y Tailwind) al formato de diapositivas por familias, crea OVAs nuevos desde una guía de aprendizaje o revisa un OVA del formato nuevo. Úsala cuando alguien del equipo pida migrar, convertir o pasar un OVA (o una unidad o materia entera) al formato nuevo, crear un OVA, o revisar o corregir uno de diapositivas, aunque no diga «skill».
---

# Asistente OVA

Esta guía la usan Claude Code (`/asistente-ova`) y Codex (`$asistente-ova`, que la lee desde `.agents/skills/asistente-ova/`). Guía tres trabajos sobre el repositorio de OVAs de CINTIA: **migrar**, **crear** y **revisar**. Todo lo que le escribas a la persona va en español, claro y sin jerga técnica: muchos miembros del equipo no son programadores.

Antes de empezar, lee lo que vas a necesitar:

- [`referencia/familias.md`](referencia/familias.md): qué familia le toca a cada materia y los componentes de cada una.
- [`referencia/contenido.md`](referencia/contenido.md): reglas de contenido y tono (la relación con la guía de aprendizaje, cuánto texto cabe en una lámina, la gamificación).
- [`referencia/motor.md`](referencia/motor.md): cómo se programa un OVA con `comun/motor.js`.

## 1. Menú inicial

Pregunta estos parámetros antes de tocar nada. Si tienes una herramienta para hacer preguntas con opciones, úsala; si no, pregúntalos en el chat, numerados. No preguntes lo que la persona ya dijo. Muchas personas del equipo no son técnicas: nunca les pidas una ruta, un nombre de carpeta ni un comando.

1. **Modo**: migrar un OVA existente · crear uno nuevo · revisar uno del formato nuevo.
2. **Alcance** (migrar o revisar): un OVA, una unidad o una materia completa. Pide el nombre de la materia o del tema en palabras y búscalo tú en `tecnico/` y `tecnologo/`.
3. **Dónde va** (solo al crear). Pregunta una cosa a la vez y ofrece como opciones lo que ya existe en el repositorio:
   1. **Programa**: Técnico o Tecnólogo.
   2. **Semestre**: los semestres que existen en ese programa.
   3. **Materia**: las materias de ese semestre, más «Materia nueva». Si es nueva, pide su nombre completo, como aparece en el plan de estudios.
   4. **Unidad**: las unidades que ya tiene la materia, más «Unidad nueva». No supongas cuántas unidades tiene una materia: varía de una a otra.
   5. **Nombre del tema**, en palabras normales (por ejemplo «Reglas de probabilidad»).

   Con eso arma la ruta: `<programa>/semestre-N/<materia>/unidad-N/<tema>/`. Cada parte va en minúsculas, sin tildes, con `ñ` como `n` y espacios como guiones (`Diseño de interfaces` → `diseno-de-interfaces`). Muéstrale la ruta a la persona y pide que la confirme. Si ya existe un OVA en esa carpeta, díselo y pregunta si prefiere revisarlo o usar otro nombre.
4. **Familia**: *automática* (recomendada) toma la de la materia en `referencia/familias.md`. Si la materia es nueva, propón una con su razón y pide confirmación; en el mismo PR agrega la fila de la materia a esa tabla. La persona puede forzar otra familia, pero adviértele que una materia con OVAs de dos familias se ve incoherente para el estudiante, y anota el motivo en el PR.
5. **Fuente** (solo al crear). Pide dos cosas:
   - **La guía de aprendizaje de la unidad (obligatoria).** Sin guía no se crea: los objetivos, las actividades, los recursos y la bibliografía salen de ella.
   - **Material adicional (opcional).** Pregunta: «¿Tienes algo más en qué apoyarnos? Por ejemplo, una presentación del docente, notas, ejemplos propios o imágenes que quieras usar.»

   Explícale cómo entregarlos: adjuntando el archivo en este chat, o dejándolo en la carpeta `_fuentes/` del repositorio (no se sube a GitHub). Sirven PDF, Word, PowerPoint, imágenes o texto pegado.

   Lee cada archivo completo antes de seguir. Si no logras leer uno (por ejemplo, un Word o un PowerPoint que tu herramienta no abre), dilo y pide que lo guarden como PDF o que peguen el texto. Nunca sigas con una guía que no leíste entera.

Repite el resumen de lo elegido en una línea y sigue.

## 2. Antes de trabajar

1. **Etiqueta `formato-anterior`.** Ejecuta `git tag -l formato-anterior`. Si no existe, detente: la crea una sola vez la persona responsable del repositorio, y sin ella no se puede recuperar la versión anterior. Si existe, la versión original de cualquier OVA se ve con `git show formato-anterior:<ruta>/index.html`.
2. **Rama.** Nunca trabajes en `main`. Trae `main` actualizado y crea una rama: `migracion/<materia>` (o `migracion/<materia>-unidad-N`) o `ova/<nombre>` al crear. Si la persona ya está en una rama de migración de esa materia, sigue en ella.
3. **Requisitos.** `node --version` debe ser 22 o más (la revisión visual lo necesita) y debe haber Google Chrome o Microsoft Edge instalados.

## 3. Migrar

Por cada OVA del alcance, en orden de unidad:

1. **Lee el original completo**: `index.html`, sus `js/`, `img/` y cualquier archivo que cargue. Saca:
   - título, materia y unidad;
   - los objetivos, con el texto literal;
   - las actividades y lo que se le pide al estudiante en cada una;
   - los recursos (nombre, descripción, URL y QR);
   - la bibliografía, completa;
   - las ideas del contenido y los ejemplos que valga la pena conservar;
   - las preguntas de la evaluación que ya tenga;
   - **cada imagen de `img/`**: ábrela y mírala, y clasifícala según «Imágenes» en `referencia/contenido.md`.
2. **Propón el guion y espera el visto bueno** (punto de control obligatorio). Muestra una tabla con una fila por lámina: sección, título, qué hace el estudiante ahí (la interacción) y qué componente de la familia usa. Agrega cuántas misiones y preguntas habrá, qué objetivo mide cada pregunta y qué pasa con cada imagen del original (se usa en tal lámina, se rehace como componente o se borra, y por qué). En una unidad o materia completa, muestra los guiones de todos los OVAs juntos y pide un solo visto bueno. No generes nada hasta que la persona diga que sí o pida cambios.
3. **Genera en la misma carpeta.** El OVA migrado reemplaza al original en su misma ruta, para que los enlaces de Moodle y GitHub Pages no cambien:
   - copia **solo** `index.html`, `ova.js` y `ova.json` de `_plantillas/<familia>/` a la carpeta del OVA. No copies su `img/`: el logo cambia de una materia a otra y el del OVA es el que vale;
   - borra lo que ya no se usa del formato anterior: `tailwind.css`, la carpeta `js/` y las imágenes que no queden enlazadas;
   - conserva `img/logo.webp`, los QR y las figuras que reutilices. Si alguna pesa más de 500 KB, redúcela con `node scripts/reducir-imagenes.mjs <ruta del OVA>`;
   - si necesitas estilos propios, crea `ova.css` y descomenta su `<link>` en el `<head>` de la plantilla;
   - llena `index.html`, `ova.js` y `ova.json` siguiendo `referencia/contenido.md` y `referencia/motor.md`.

   En `ova.json`, el campo `origen` queda `{ "tipo": "migrado", "ruta": "<la misma ruta>", "version": "formato-anterior" }`. El campo `estado` sigue en `"borrador"` hasta el paso 7.
4. **Íconos.** Usa los que ya están en `comun/iconos.js` (la lista está en su primera línea). Si necesitas uno nuevo, sigue la cabecera de `comun/construir-iconos.mjs` para regenerar el archivo, y avisa en el PR. Ese archivo es generado: si choca con otra rama al fusionar, se vuelve a generar, no se edita a mano.
5. **Valida**: `node scripts/validar-ova.mjs <ruta del OVA>`. Corrige hasta que diga `✅ Validación OK`.
6. **Revisión visual**: `node scripts/revisar-ova.mjs <ruta del OVA>`. Recorre todas las láminas en computador y en celular, y guarda capturas en `_capturas/<ruta>/`. Corrige cada error. Luego **mira tú las capturas**: abre las imágenes, al menos la portada, una de contenido, el centro de misiones y la evaluación, en los dos tamaños. Busca lo que el script no detecta: texto demasiado pequeño, láminas vacías o saturadas, colores que no se leen.
7. **Pruébalo como estudiante.** Si puedes abrir un navegador, sirve el repositorio con `node scripts/servir.mjs` (o usa el servidor de vista previa si ya hay uno corriendo) y juega el OVA: descubrimientos, misiones y la evaluación hasta el final, sin errores en la consola. Cuando todo pase, cambia `estado` a `"listo"` en `ova.json`.
8. **Commit** por OVA, con un mensaje en español que diga qué OVA se migró y a qué familia.

Al terminar el alcance, entrega:

- un resumen por OVA: número de láminas, misiones y preguntas, y lo que no se pudo conservar del original con su motivo;
- la ruta de cada `_capturas/<ruta>/revision.html`.

### Entregar para revisión

Al terminar, pregunta: «¿Lo subo para que lo revise el responsable?». Solo con un sí:

1. Ejecuta `git fetch origin` y `git push -u origin <rama>`. Nunca uses `--force`. Si el push falla, explica en palabras sencillas qué pasó y no insistas.
2. Arma el enlace para abrir el Pull Request: `https://github.com/<dueño>/<repositorio>/pull/new/<rama>`, con el dueño y el repositorio que salen de `git remote get-url origin`.
3. Entrega el texto del PR listo para copiar, siguiendo `.github/PULL_REQUEST_TEMPLATE.md` y con las casillas que ya comprobaste marcadas.
4. Explica los pasos que siguen: abrir el enlace, pegar el texto, pulsar «Create pull request» y avisarle al responsable.

El PR va a `main`; lo revisa y fusiona un responsable. Tú nunca fusionas.

## 4. Crear

Igual que migrar, con estas diferencias:

1. **Ficha de la guía** (punto de control, antes del guion). Muestra lo que sacaste de la guía, en un formato fácil de revisar para alguien no técnico:
   - los objetivos, con el texto literal;
   - las actividades, con lo que se le pide al estudiante en cada una;
   - los recursos, con su nombre y su enlace;
   - la bibliografía;
   - las imágenes que trae la guía o el material adicional;
   - lo que tomarás del material adicional.

   Marca lo que falta o está incompleto: «la guía no trae bibliografía», «la actividad 2 remite a un anexo que no está», «este enlace no abre». Pregunta qué hacer con cada punto; no lo inventes ni lo completes por tu cuenta. Sigue al guion solo cuando la persona confirme la ficha.
2. **Guion** (punto de control, igual de obligatorio que al migrar). Introducción, Objetivos, Actividades, Recursos y Bibliografía conservan lo que dice la guía. El Contenido aporta información complementaria, apoyada en el material adicional si lo hay, y la Evaluación es nueva (ver `referencia/contenido.md`).
3. **La carpeta no existe**: créala en la ruta confirmada en el menú. Aquí sí copias la plantilla completa, pero si otro OVA de la misma materia tiene su propio `img/logo.webp`, usa ese.
4. **Imágenes**: solo las de la guía, las del material adicional y los QR. Nunca las descargues de internet ni las inventes. Si una imagen viene dentro de un PDF o un Word y no puedes sacarla, pídele a la persona el archivo de la imagen. Sigue las reglas de «Imágenes» en `referencia/contenido.md`.
5. **QR**: genéralos en `img/` para cada recurso. El comentario de la sección Recursos de la plantilla trae el comando.
6. **Ficha `ova.json`**: `origen` queda `{ "tipo": "nuevo", "ruta": "<nombre del archivo de la guía>", "version": null }`.
7. **Desde aquí**, sigue los pasos 4 a 8 de migrar: íconos, validar, revisión visual, probarlo como estudiante y commit.

## 5. Revisar

Para un OVA del formato nuevo:

1. Ejecuta `node scripts/validar-ova.mjs <ruta>` y `node scripts/revisar-ova.mjs <ruta>`.
2. Mira las capturas como en el paso 6 de migrar.
3. Compara con las reglas de `referencia/contenido.md`: guion, tono, una idea por lámina, objetivos medidos por la evaluación.
4. Entrega una lista corta: primero lo que bloquea (errores), luego lo que conviene mejorar. Cada punto dice la lámina y qué cambiar.

No corrijas nada sin que la persona lo pida. Si lo pide, corrige y vuelve a correr los dos scripts.

## 6. Si el trabajo queda a medias

Puede pasar: la persona te interrumpe, falta un dato, aparece un error que no sabes resolver o se acaba la conversación. Nunca termines en silencio. Antes de cerrar, dile a la persona:

- en qué OVA y en qué paso quedaste (por ejemplo, «Migrar, paso 6: revisión visual»);
- qué quedó hecho y qué falta, en una lista corta;
- qué archivos cambiaron sin commit, y si se pueden conservar o conviene descartarlos;
- si hay algo del formato anterior que todavía sobra (`tailwind.css`, `js/`, imágenes sin usar).

Un OVA a medias conserva `estado: "borrador"` en `ova.json`. Si la persona quiere guardar el avance, haz un commit en la rama con un mensaje que empiece por «Borrador:», para que quien siga sepa que no está terminado.

## Lo que nunca se hace

- Editar `comun/` (motor, estilos de familia, librerías) dentro de una migración. Lo que un OVA necesite aparte va en su propio `ova.css`, enlazado después del CSS de la familia. Si un componente sirve a toda la familia, propónlo en un PR aparte.
- Cargar librerías, fuentes o imágenes desde internet. Todo está en `comun/vendor/`; la única carga externa es `elens.js`, que es obligatoria.
- Incrustar videos de YouTube o inventar URLs. Usa la tarjeta `recurso-ext-N` que trae la plantilla.
- Cambiar los objetivos de la guía o mencionar la guía ante el estudiante.
- Cambiar la ruta del OVA al migrarlo.
- Hacer push sin preguntar, forzar un push, fusionar un PR o trabajar sobre `main`.
- Descargar imágenes de internet o inventar contenido que no está en la guía, el material adicional o el OVA original.
- Dejar un trabajo a medias sin decir en qué paso quedó y qué falta.
