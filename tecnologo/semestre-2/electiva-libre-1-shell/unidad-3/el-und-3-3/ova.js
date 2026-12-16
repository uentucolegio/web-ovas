/* =========================================================
   OVA Scripts para respaldos y diagnóstico del sistema · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u3-3',
        xpMax: 120,
        descubrimientos: ['tar', 'diag'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { tar: new Set(), diag: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) descubrir(id, pieza);
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Al inicio de un script aparece la línea #!/usr/bin/env bash. ¿Por qué se prefiere frente a #!/bin/bash?", opciones: ["Porque otorga permiso de ejecución al archivo automáticamente.", "Porque busca bash en el PATH del usuario, por lo que es más portátil que escribir la ruta de forma fija.", "Porque comprime el script para que ocupe menos espacio.", "Porque impide que el script reciba argumentos."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Escribiste scripts/respaldo.sh y al ejecutar ./scripts/respaldo.sh aparece «Permission denied». ¿Cuál es la solución?", opciones: ["Asignar permiso con chmod +x scripts/respaldo.sh, o ejecutarlo con bash scripts/respaldo.sh.", "Eliminar la línea del shebang.", "Cambiar la extensión .sh por .tar.gz.", "Ejecutar el script desde el directorio /etc."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un compañero escribió FECHA = $(date +%F) y Bash muestra un error. ¿Cuál es la causa?", opciones: ["La sustitución de comandos $(...) no existe en Bash.", "Las variables deben escribirse siempre en minúsculas.", "El comando date no admite el formato +%F.", "Al dejar espacios alrededor del signo igual, Bash interpreta FECHA como un comando; debe escribirse FECHA=$(date +%F)."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Tras ejecutar ./respaldo.sh ~/proyectos/no-existe el script termina con exit 1. ¿Cómo se consulta ese código de salida y qué significa?", opciones: ["Con echo $#; significa que se enviaron cero argumentos.", "Con echo $0; significa que el script terminó correctamente.", "Con echo $?; un valor distinto de 0 indica que ocurrió un error.", "Con echo $1; significa que el respaldo se creó una vez."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un estudiante ejecutó tar -cfz respaldo.tar.gz proyecto/ y obtuvo un archivo llamado «z». ¿Por qué ocurrió?", opciones: ["Porque -f toma el siguiente texto como nombre del archivo; la f debe ser la última letra del bloque (-czf).", "Porque la opción -c solo funciona con carpetas vacías.", "Porque tar no puede comprimir con gzip.", "Porque faltó la opción --exclude."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "En tar -czf respaldo.tar.gz -C /etc nginx, ¿qué efecto tiene la opción -C /etc?", opciones: ["Comprime el respaldo con el nivel máximo de compresión.", "Copia el archivo de configuración al directorio /etc.", "Excluye del respaldo la carpeta /etc.", "Cambia al directorio /etc antes de operar, de modo que el respaldo guarde rutas relativas (nginx/...) en lugar de /etc/nginx/...."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Vas a ejecutar rsync -a --delete origen/ destino/. ¿Qué precaución debes tomar antes de ejecutarlo de verdad?", opciones: ["Añadir la opción -z para que no se borre nada.", "Probarlo primero con --dry-run y revisar la salida, porque --delete elimina del destino lo que ya no existe en el origen.", "Ejecutarlo siempre con sudo.", "Quitar la barra final del origen para que sea más seguro."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Qué hace find ~/respaldos -maxdepth 1 -type f -name 'tienda-web_*.tar.gz' -mtime +7 -delete?", opciones: ["Elimina todas las carpetas de ~/respaldos.", "Lista los respaldos de los últimos 7 días sin borrarlos.", "Elimina los archivos de respaldo de tienda-web modificados hace más de 7 días, sin entrar en subcarpetas.", "Comprime con gzip los respaldos de tienda-web."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "¿Por qué find ~/respaldos -delete -name '*.tar.gz' es peligroso?", opciones: ["Porque find evalúa las expresiones de izquierda a derecha y -delete borra todo antes de filtrar por nombre; -delete debe ir al final.", "Porque -name no admite comillas simples.", "Porque -delete solo funciona con directorios.", "Porque find no puede recorrer la carpeta ~/respaldos."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Con archivo=\"hero-banner.WEBP\", ¿qué producen ${archivo##*.} y ${archivo,,}?", opciones: ["hero-banner y HERO-BANNER.WEBP.", ".WEBP y hero.banner.webp.", "hero-banner.WEBP y WEBP.", "WEBP (la extensión) y hero-banner.webp (todo en minúsculas)."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "En el script organizar.sh, ¿qué ocurre con un archivo cuya extensión no aparece en ningún patrón del case, como notas.txt?", opciones: ["Se elimina del origen.", "Coincide con el caso por defecto *) y se mueve a la carpeta otros/ para revisión manual.", "El script se detiene con un error.", "Se mueve a la carpeta img/ por defecto."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Quieres las cinco IP con más peticiones en access.log. ¿Qué error produce omitir el primer sort en awk '{print $1}' log | sort | uniq -c | sort -rn | head -n 5?", opciones: ["uniq solo agrupa líneas iguales consecutivas; sin ordenar antes, el conteo sale fragmentado e incorrecto.", "awk deja de imprimir la primera columna.", "head muestra las líneas en orden alfabético.", "No ocurre ningún error: el resultado es idéntico."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al revisar la memoria con free -h, ¿qué columna indica realmente cuánta RAM queda disponible para las aplicaciones?", opciones: ["free, porque muestra la memoria sin usar.", "shared, porque muestra la memoria compartida.", "used, porque indica lo que falta por usar.", "available, porque Linux usa la RAM libre como caché y la libera cuando se necesita."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Cuándo se ejecuta la tarea de cron 0 */6 * * * /home/estudiante/scripts/diagnostico.sh?", opciones: ["Una vez al día, a las 6:00 a. m.", "Cada seis minutos.", "Cada seis horas, en el minuto 0 de la hora (00:00, 06:00, 12:00 y 18:00).", "Solo los días 6 de cada mes."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "Un script funciona en la terminal pero falla en cron y no queda ningún mensaje. ¿Qué medidas corresponden?", opciones: ["Usar rutas relativas con ~ y quitar el permiso de ejecución.", "Programarlo cada minuto para que cron lo reintente.", "Usar rutas absolutas, invocar herramientas con su ruta completa (which node) y guardar la salida con >> archivo.log 2>&1.", "Escribir el script sin shebang para que cron lo interprete mejor."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) tocar(pieza);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡El servidor se cuida solo con tus scripts!' } }
    });
})();
