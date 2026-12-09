# 🧪 Piloto: OVAs en formato de diapositivas animadas

Esta carpeta guarda **prototipos** de un formato nuevo para los OVAs: diapositivas
con animaciones e interacciones (estilo Genially) en lugar de una página web con scroll.

- **Queda fuera de las validaciones.** `scripts/validar-ova.mjs` ignora la carpeta
  `piloto/`, y `scripts/generar-enlaces.mjs` solo publica en el listado lo que está en
  `tecnico/` y `tecnologo/`. La revisión visual sí sirve aquí:
  `node scripts/revisar-ova.mjs piloto`.
- **No reemplaza al OVA original**, que sigue en su ruta de siempre.

La portada [`index.html`](index.html) explica la propuesta a quien la revisa: qué cambia,
las cinco familias con su piloto, lo que todos comparten y cómo está organizada la carpeta.
Sus miniaturas están en `img/` (capturas de la primera diapositiva de cada piloto).

## Pilotos

| Piloto | Familia | OVA original |
|---|---|---|
| [`bucles-iterativos/`](bucles-iterativos/) | 💻 Laboratorio de código | `tecnico/semestre-1/fundamentos-de-programacion/unidad-2/bucles-iterativos` |
| [`estructura-app-nube/`](estructura-app-nube/) | 🛡️ Sala de máquinas | `tecnico/semestre-3/servicios-computacion-nube/unidad-1/estructura-de-una-app-en-la-nube` |
| [`funciones/`](funciones/) | 📐 Pizarra viva | `tecnico/semestre-1/matematica-basica/unidad-1/funciones` |
| [`simple-present/`](simple-present/) | 🗣️ Idiomas | `tecnico/semestre-1/ingles-i/unidad-1/simple-present` |
| [`lean-canvas/`](lean-canvas/) | 🧠 Taller de habilidades | `tecnico/semestre-3/innovacion-emprendimiento-digital/unidad-2/lean-startup-lean-canvas` |

> **Pronunciación en Idiomas.** El piloto de Simple Present usa la voz en inglés del
> navegador (`speechSynthesis`) para el botón de escuchar de cada ejemplo, igual que el
> OVA original. No es la lectura de la página (eso lo hace elens.js), así que no es la
> «voz duplicada» que señala el validador en los OVAs normales.

## Tecnología del piloto

| Para | Librería | Licencia |
|---|---|---|
| Diapositivas | [Reveal.js](https://revealjs.com) 5.1.0 | MIT |
| Animaciones | [GSAP](https://gsap.com) 3.12.5 | Gratuita (licencia estándar de GSAP) |
| Escena 3D | [Three.js](https://threejs.org) r160 | MIT |
| Figuras isométricas | [Anatomy](https://github.com/wheresryan22/anatomy) (skill de Claude Code) | MIT |
| Íconos | [Lucide](https://lucide.dev) 1.75.0, solo los usados, en `comun/iconos.js` | ISC |

### Íconos (Lucide)

Los pilotos usan íconos en lugar de emojis: se ven igual en todos los sistemas y
toman el color del texto. En el HTML se escriben como `<i class="ico" data-icono="rocket"></i>`
y en el código con `icono('star')`. `comun/iconos.js` se genera con **solo** los íconos que
aparecen en los pilotos:

```
npm pack lucide-static@1.75.0 && tar -xzf lucide-static-1.75.0.tgz
node comun/construir-iconos.mjs package/icons
```

Al agregar un ícono nuevo a un piloto hay que volver a ejecutarlo. La licencia está en
`comun/LICENCIA-LUCIDE.txt`.

### Lo compartido vive en `comun/` (en la raíz del repositorio)

Desde la herramienta de migración, los pilotos ya no traen su propio CSS ni su propio
motor: usan lo mismo que usarán los OVAs migrados.

| Archivo | Qué es |
|---|---|
| `comun/motor.js` | `window.OVA`: navegación, modo celular, progreso, insignias, misiones por casos y evaluación |
| `comun/familias/<familia>.css` | el estilo de cada familia (idiomas, laboratorio, pizarra, taller, sala) |
| `comun/iconos.js` | los íconos Lucide usados |
| `comun/vendor/` | Reveal, GSAP, Three.js y las fuentes, con versión fija y su licencia (ver su README) |

El JS de cada piloto (`idiomas.js`, `piloto.js`, `pizarra.js`, `taller.js`, `sala.js`) solo
tiene lo propio de su tema. Las plantillas para OVAs nuevos están en [`_plantillas/`](../_plantillas/).

### La figura isométrica de Sala de máquinas

`estructura-app-nube/figura/rack.html` es una página autónoma (no usa CDN) que el
piloto carga en un `<iframe>` y maneja con `postMessage`. Tiene tres modos (`?modo=`):

- `viaje`: una petición recorre router, balanceador, servidor y base de datos (entera o paso a paso).
- `taller`: el rack se desarma por conjuntos (cada uno con su resorte) y cada pieza se
  inspecciona; los servidores y el balanceador salen como cajones, se les desliza la tapa y
  se ven su CPU, RAM, discos, ventiladores, fuente y tarjeta de red.
- `escalado`: los servidores entran o salen del rack según la carga.

Se genera con el kit de Anatomy:

```
node piloto/estructura-app-nube/figura/build.mjs
```

El script busca el kit en `~/.claude/skills/anatomy` (o en la ruta de la variable
`ANATOMY_KIT`). El HTML generado queda en el repositorio, así que solo hace falta
regenerarlo si cambia la figura.

Las librerías ya no se cargan desde un CDN: están guardadas en `comun/vendor/` con la
versión fija, para no depender de un servicio externo (es la misma lección del CDN de
Tailwind). La única carga externa es `elens.js`, que es obligatoria.

## Qué conserva de las reglas actuales

- Las 7 secciones con sus `id` y en orden (`introduccion` → `bibliografia`), ahora
  como grupos de diapositivas.
- Plugin de accesibilidad `elens.js`, tipografía Poppins, paleta verde/slate, logo y
  pie de créditos de CINTIA (una sola vez, en la última diapositiva).
- Gamificación dentro de las secciones Contenido y Actividades.
- Respeta `prefers-reduced-motion`: sin transiciones ni animaciones para quien las
  tenga desactivadas en su sistema.
