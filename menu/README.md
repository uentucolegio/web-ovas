# Menú del tema para Moodle

Una sola página para todos los cursos. En vez de poner en Moodle el OVA, la guía y los recursos uno debajo del otro, cada tema lleva **un iframe** con un menú de tres tarjetas:

- **Objeto Virtual de Aprendizaje**: abre el OVA.
- **Guía de aprendizaje**: abre el flip de la guía.
- **Recursos**: abre el OVA directamente en su sección de recursos.

Cada tarjeta se abre en una ventana dentro del mismo recuadro, con botones para ampliarla a pantalla completa, abrirla en una pestaña nueva o cerrarla.

## Cómo se pone en Moodle

Solo cambia la ruta del OVA (`?ova=`), que es la misma carpeta del repositorio:

```html
<iframe src="https://uentucolegio.github.io/web-ovas/menu/?ova=tecnico/semestre-2/ingles-ii/unidad-1/job-roles-workplace-vocabulary"
        width="100%" height="700" style="border:0" allow="fullscreen" allowfullscreen></iframe>
```

`allow="fullscreen"` es lo que permite que el botón **Ampliar** use la pantalla completa; sin él, la ventana solo ocupa todo el recuadro.

El título, la materia y la unidad se leen del OVA: si el OVA cambia (por ejemplo, al migrarlo al formato nuevo), el menú se actualiza solo y no hay que tocar Moodle.

## De dónde sale la guía

De [`guias.csv`](guias.csv), con dos columnas:

```csv
ruta,guia
tecnico/semestre-2/ingles-ii/unidad-1/job-roles-workplace-vocabulary,https://view.ecodestudio.dev/flips/mlvekcwt-bjfxunwy
```

- `ruta` puede ser la de un OVA o la de una **unidad** completa (`tecnico/semestre-1/ingles-i/unidad-1`), si todos sus OVAs comparten guía. Gana la más específica.
- `guia` es la dirección completa del flip, con `https://`.
- Las líneas que empiezan por `#` son comentarios.

Si un OVA no tiene guía, la tarjeta aparece en gris con el texto «Guía aún no disponible».

Para un caso puntual se puede forzar otra guía desde Moodle, sin tocar el archivo, con el código del flip: `menu/?ova=<ruta>&guia=<código>`.

El validador (`node scripts/validar-ova.mjs`) revisa `guias.csv` en cada Pull Request: que cada ruta exista, que la guía sea una dirección `https://` y que no haya rutas repetidas. Al final indica cuántos OVAs ya tienen guía.

## Probarlo en local

```powershell
node scripts/servir.mjs
```

Y abrir `http://localhost:8732/menu/?ova=<ruta del OVA>`.
