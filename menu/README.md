# Menú del tema para Moodle

Una sola página para todos los cursos. En vez de poner en Moodle el OVA, la guía y los recursos uno debajo del otro, cada tema lleva **un iframe** con tres tarjetas:

- **Objeto Virtual de Aprendizaje**: abre el OVA.
- **Guía de aprendizaje**: abre el flip de la guía.
- **Recursos**: lista los videos de CINTIA y el material de estudio del docente para ese tema.

Cada tarjeta se abre en una ventana dentro del mismo recuadro, con botones para ampliarla a pantalla completa, abrirla en una pestaña nueva o cerrarla.

El menú es blanco y no lleva encabezado, créditos ni el plugin de accesibilidad: se integra con la página de Moodle. El OVA, que se abre adentro, sí los trae.

## Cómo se pone en Moodle

Solo cambia la ruta del OVA (`?ova=`), que es la misma carpeta del repositorio:

```html
<iframe src="https://uentucolegio.github.io/web-ovas/menu/?ova=tecnico/semestre-2/ingles-ii/unidad-1/job-roles-workplace-vocabulary"
        width="100%" height="700" style="border:0" allow="fullscreen" allowfullscreen></iframe>
```

- La altura de 700 es para la ventana: el OVA, la guía y los videos se abren dentro de ese mismo recuadro.
- `allow="fullscreen"` es lo que permite que el botón **Ampliar** use la pantalla completa; sin él, la ventana solo ocupa todo el recuadro.

## Guías: `guias.csv`

```csv
ruta,guia
tecnico/semestre-2/ingles-ii/unidad-1/job-roles-workplace-vocabulary,https://view.ecodestudio.dev/flips/mlvekcwt-bjfxunwy
```

- `ruta` puede ser la de un OVA o la de una **unidad** completa (`tecnico/semestre-1/ingles-i/unidad-1`), si todos sus OVAs comparten guía. Gana la más específica.
- `guia` es la dirección completa del flip, con `https://`.

Si un OVA no tiene guía, la tarjeta aparece en gris con el texto «Guía aún no disponible». Para un caso puntual se puede forzar otra guía desde Moodle, sin tocar el archivo, con el código del flip: `menu/?ova=<ruta>&guia=<código>`.

## Recursos: `recursos.csv`

Solo van **videos de CINTIA** y **material de estudio que entregue el docente**. El archivo vive en el repositorio: lo cambia el equipo por Pull Request, así que ni estudiantes ni nadie de fuera pueden agregar nada. El docente envía su material al equipo y alguien lo sube.

```csv
ruta,tipo,titulo,enlace
tecnico/semestre-2/ingles-ii/unidad-1,video,Video de bienvenida a la unidad,https://drive.google.com/file/d/<id>/view?usp=sharing
tecnico/semestre-2/ingles-ii/unidad-1/job-roles-workplace-vocabulary,material,"Vocabulario del trabajo, lista para estudiar",https://docs.google.com/document/d/<id>/edit
```

- `ruta`: la de un OVA o la de una unidad. Aquí **se juntan**: un recurso de la unidad sale en todos sus OVAs, y debajo van los del OVA.
- `tipo`: `video` o `material`. En la ventana salen agrupados en «Videos» y «Material de estudio».
- `titulo`: lo que ve el estudiante. Si lleva comas, va entre comillas.
- `enlace`: la dirección completa, con `https://`.
  - Google Drive (videos, PDF), Google Docs, Presentaciones, Hojas, YouTube y Vimeo se ven **dentro** de la ventana. Basta con pegar el enlace para compartir; el menú lo convierte en vista previa.
  - Los archivos de Drive tienen que estar compartidos como **«Cualquier persona con el enlace»**. Si no, el estudiante ve un aviso de permisos.
  - Cualquier otro sitio se abre en una pestaña nueva.

Si un OVA no tiene recursos, la tarjeta aparece en gris con el texto «Aún no hay recursos».

## Revisión automática

El validador (`node scripts/validar-ova.mjs`) revisa los dos archivos en cada Pull Request:

- que cada ruta exista;
- que las direcciones empiecen por `https://`;
- que `tipo` sea `video` o `material` y que haya título;
- que no haya filas repetidas.

Al final indica cuántos OVAs ya tienen guía y cuántos tienen recursos.

## Probarlo en local

```powershell
node scripts/servir.mjs
```

Y abrir `http://localhost:8732/menu/?ova=<ruta del OVA>`.
