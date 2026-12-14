# Librerías de terceros

Los OVAs no cargan nada desde un CDN: todo lo que necesitan está en esta carpeta, con la
versión fija. Es la lección del CDN de Tailwind, que se descontinuó y dejó los OVAs rotos.

| Carpeta | Librería | Versión | Licencia | Para qué |
|---|---|---|---|---|
| `reveal/` | [Reveal.js](https://revealjs.com) | 5.1.0 | MIT (`reveal/LICENSE`) | Las diapositivas |
| `gsap/` | [GSAP](https://gsap.com) y MotionPathPlugin | 3.12.5 | [Licencia estándar de GSAP](https://gsap.com/standard-license), gratuita | Las animaciones |
| `three/` | [Three.js](https://threejs.org) y OrbitControls | 0.160.0 | MIT (`three/LICENSE`) | Escenas 3D (solo Laboratorio de código) |
| `fuentes/` | Poppins, JetBrains Mono, Caveat, Kalam y Patrick Hand ([Fontsource](https://fontsource.org)) | 5.3.1 | OFL (`LICENSE` en cada carpeta) | Tipografía |

Se descargaron de jsDelivr (`cdn.jsdelivr.net/npm/<paquete>@<versión>/...`). **No se editan a
mano.** Para actualizar una librería, se descarga la versión nueva en la misma ruta, se prueba con
los pilotos y se cambia la versión en esta tabla.

## Cómo se cargan desde un OVA

Un OVA vive en `tecnico/semestre-N/materia/unidad-N/ova/`, así que `comun/` queda cinco
carpetas arriba:

```html
<link rel="stylesheet" href="../../../../../comun/vendor/fuentes/fuentes.css">
<link rel="stylesheet" href="../../../../../comun/vendor/reveal/reveal.css">
...
<script src="../../../../../comun/vendor/reveal/reveal.js"></script>
<script src="../../../../../comun/vendor/gsap/gsap.min.js"></script>
```

Three.js es un módulo y se carga con un mapa de importación:

```html
<script type="importmap">
{ "imports": {
    "three": "../../../../../comun/vendor/three/three.module.min.js",
    "three/addons/": "../../../../../comun/vendor/three/addons/"
} }
</script>
```
