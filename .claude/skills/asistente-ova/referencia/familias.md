
| 3 | `estructuras-de-datos` | laboratorio |# Familias

Cada materia tiene una familia. Todos los OVAs de una materia usan la misma, para que el estudiante reconozca el ambiente. La plantilla de cada familia está en `_plantillas/<familia>/`, y su ejemplo completo es el piloto indicado: antes de escribir un OVA, **abre el piloto de su familia** y reutiliza sus componentes.

| Familia | Carpeta | Ambiente | Piloto |
|---|---|---|---|
| Idiomas | `idiomas` | cómic: viñetas, globos de diálogo, pronunciación | `piloto/simple-present` |
| Laboratorio de código | `laboratorio` | editor y consola: código que se ejecuta paso a paso | `piloto/bucles-iterativos` |
| Pizarra viva | `pizarra` | pizarra de tiza y papel cuadriculado: fórmulas y gráficas que se construyen | `piloto/funciones` |
| Taller de habilidades | `taller` | tablero de notas adhesivas: lienzos, casos, decisiones | `piloto/lean-canvas` |
| Sala de máquinas | `sala` | infraestructura: piezas encadenadas, racks, flujos de datos | `piloto/estructura-app-nube` |

## Familia por materia

Si la materia no aparece aquí, no la decidas sola: propón una familia según el ambiente y pide confirmación.

### Técnico

| Semestre | Materia (carpeta) | Familia |
|---|---|---|
| 1 | `aprendizaje-autonomo` | taller |
| 1 | `fundamentos-de-programacion` | laboratorio |
| 1 | `habilidades-comunicativas-1` | taller |
| 1 | `ingles-i` | idiomas |
| 1 | `introduccion-programacion-web` | laboratorio |
| 1 | `matematica-basica` | pizarra |
| 2 | `backend` | laboratorio |
| 2 | `base-de-datos` | laboratorio |
| 2 | `diseno-interfaces-usuario-frontend` | laboratorio |
| 2 | `estadistica-y-probabilidad` | pizarra |
| 2 | `habilidades-comunicativas-2` | taller |
| 2 | `ingles-ii` | idiomas |
| 3 | `backend-2` | laboratorio |
| 3 | `innovacion-emprendimiento-digital` | taller |
| 3 | `proyecto-web` | laboratorio |
| 3 | `seguridad-aplicaciones-web` | laboratorio |
| 3 | `servicios-computacion-nube` | sala |

### Tecnólogo

| Semestre | Materia (carpeta) | Familia |
|---|---|---|
| 1 | `algebra-lineal` | pizarra |
| 1 | `aprendizaje-autonomo` | taller |
| 1 | `arquitectura-sistemas` | sala |
| 1 | `competencias-comunicativas` | taller |
| 1 | `fundamentos-matematicos` | pizarra |
| 1 | `introduccion-logica-programacion` | laboratorio |
| 2 | `base-de-datos-1` | laboratorio |
| 2 | `electiva-libre-1-shell` | laboratorio |
| 2 | `estadistica` | pizarra |
| 2 | `ingles-i` | idiomas |
| 2 | `programacion-orientada-a-objetos` | laboratorio |
| 2 | `requerimientos-sistemas-informacion` | taller |
| 3 | `base-de-datos-2` | laboratorio |
| 3 | `electiva-libre-ii` | laboratorio |
| 3 | `ingles-ii` | idiomas |
| 3 | `metodologia-de-la-investigacion` | taller |

## Componentes por familia

Las clases comunes sirven en todas las familias:

- **Esqueleto:** `barra`, `portada`, `portada-grid`, `etiqueta`, `titulo-xl`, `resalta`, `lead`, `pista`, `nota`, `objetivos`.
- **Gamificación:** `descubre-chip`, `centro`, `xp-caja`, `insignias`, `mision-cabecera`, `xp-chip`, `retro`, `casos` / `m3-caso`.
- **Evaluación y cierre:** `quiz`, `recursos`, `biblio`, `creditos`.
- **Botones y fragmentos:** `btn`, `fila-centro`, `fragment`.

`tarjetas-3` / `tarjeta` existen en todas menos en Sala, que usa `cadena` / `eslabon`.

| Familia | Componentes propios (ver el piloto para el HTML exacto) |
|---|---|
| Idiomas | `tira-portada`, `vineta`, `globo`, `globo-grande` con botón de escuchar (voz en inglés del navegador: aquí sí se permite, es el modelo de pronunciación), `regla-chip`, `quiz-frase` para completar oraciones |
| Laboratorio | `codigo` (con `kw`, `str` y `linea` para resaltar la línea que se ejecuta), `traza` (tabla de variables paso a paso), `consola`, escena 3D con Three.js (`escalera-3d.js` del piloto) |
| Pizarra | `pizarra` con `tiza-titulo` y `formula`, `plano-svg` (gráficas que se dibujan con GSAP) |
| Taller | `nota-adh` (colores `n1` a `n9`), `mini-lienzo` (un lienzo que se llena por bloques) |
| Sala | `cadena` / `eslabon`, figura isométrica en `iframe` (`figura/rack.html` del piloto, hecha con la skill Anatomy) |

## Qué interacción sirve para qué

| Si la idea es… | Usa |
|---|---|
| un proceso o un ciclo | una animación por pasos con botón «Siguiente» (traza, cadena, pizarra que se construye) |
| comparar dos o tres cosas | tarjetas o columnas que se revelan con `fragment` |
| clasificar o decidir | una misión por casos (`data-mision-casos`) |
| practicar una regla | completar el hueco (`quiz-hueco`) o elegir la forma correcta |
| explorar algo complejo | una figura que se toca por partes, y cada parte es un descubrimiento |
