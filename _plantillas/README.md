# Plantillas del formato de diapositivas

Una plantilla por familia. Todas comparten el esqueleto (las 7 secciones, la barra, el centro de misiones, la evaluación y los créditos) y cambian en la portada y en los componentes de cada familia.

| Familia | Carpeta | Para materias de… | Ejemplo completo |
|---|---|---|---|
| Idiomas | `idiomas/` | inglés y otros idiomas | [`piloto/simple-present`](../piloto/simple-present/) |
| Laboratorio de código | `laboratorio/` | programación, bases de datos, web | [`piloto/bucles-iterativos`](../piloto/bucles-iterativos/) |
| Pizarra viva | `pizarra/` | matemáticas, estadística, lógica | [`piloto/funciones`](../piloto/funciones/) |
| Taller de habilidades | `taller/` | comunicación, emprendimiento, aprendizaje autónomo | [`piloto/lean-canvas`](../piloto/lean-canvas/) |
| Sala de máquinas | `sala/` | infraestructura, nube, redes, arquitectura | [`piloto/estructura-app-nube`](../piloto/estructura-app-nube/) |

## Qué trae cada plantilla

```
<familia>/
├── index.html   ← las 7 secciones; los textos a reemplazar van entre [[ y ]]
├── ova.js       ← evaluación, descubrimientos y animaciones propias del OVA
├── ova.json     ← ficha: materia, unidad, familia, origen y objetivos
└── img/logo.webp
```

Todo lo demás (Reveal, GSAP, fuentes, íconos, el motor y el estilo de la familia) vive en [`comun/`](../comun/) y se enlaza con rutas `../../../../../comun/…`. Por eso la plantilla funciona solo cuando se copia a su ruta definitiva: `tecnico/semestre-N/materia/unidad-N/<ova>/`.

## Cómo se usa

Lo normal es no copiarla a mano: la skill del repositorio (`/ova` en Claude Code, o [`AGENTS.md`](../AGENTS.md) en Codex) la copia, la llena y la revisa. Ver [`MIGRAR.md`](../MIGRAR.md).

Si la usas a mano:

1. Copia la carpeta de la familia a la ruta del OVA.
2. Reemplaza cada `[[…]]` en `index.html`, `ova.js` y `ova.json`. El validador no deja pasar ninguno.
3. Genera los QR de los recursos en `img/` (el comentario de la sección Recursos trae el comando).
4. `node scripts/validar-ova.mjs <ruta del OVA>` y `node scripts/revisar-ova.mjs <ruta del OVA>`.

## Cambiar las plantillas

No edites las cinco a mano: se generan con

```
node _plantillas/construir-plantillas.mjs
```

La base común y lo propio de cada familia están en ese script. Si agregas íconos nuevos, regenera también `comun/iconos.js` (ver la cabecera de [`comun/construir-iconos.mjs`](../comun/construir-iconos.mjs)).
