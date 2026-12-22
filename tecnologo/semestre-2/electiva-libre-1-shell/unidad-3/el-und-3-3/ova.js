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
    const { $, $$, I, descubrir, registrar, estado, guardar, refrescarProgreso } = ova;

    const vistos = { tar: new Set(), diag: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) $(`[data-comprueba="${id}"]`).hidden = false;
    }

    /* Al abrir todas las fichas aparece una pregunta: el descubrimiento se da al responderla bien */
    function comprobar(b, caja) {
        if (caja.classList.contains('resuelto')) return;
        const ok = b.dataset.opcion === caja.dataset.correcta, r = $('.retro', caja);
        $$('button', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.textContent = ok ? `¡Correcto! ${caja.dataset.bien}` : `${caja.dataset.pista} Inténtalo otra vez.`;
        if (ok) { caja.classList.add('resuelto'); descubrir(caja.dataset.comprueba, b); }
    }

    /* Misiones: después de la respuesta del motor, explica por qué (acierto) o da una pista (error) */
    function explicarCaso(b) {
        const caso = b.closest('[data-mision-casos] .m3-caso'), ok = b.classList.contains('ok');
        if (!caso || caso.dataset.explicado || !(ok || b.classList.contains('mal'))) return;
        if (ok) caso.dataset.explicado = 'si';
        const r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        r.textContent = `${ok ? caso.dataset.bien : caso.dataset.pista} ${r.textContent}`;
    }

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Al inicio de un script aparece la línea #!/usr/bin/env bash. ¿Por qué se prefiere frente a #!/bin/bash?", opciones: ["Porque otorga permiso de ejecución al archivo automáticamente.", "Porque busca bash en el PATH del usuario, por lo que es más portátil que escribir la ruta de forma fija.", "Porque comprime el script para que ocupe menos espacio.", "Porque impide que el script reciba argumentos."], correcta: 1, bien: "No todos los sistemas guardan bash en /bin; env lo encuentra en el PATH.", mal: "Lee la ruta: env es un programa que busca otro programa.", objetivo: 'o1' },
        { pregunta: "Escribiste scripts/respaldo.sh y al ejecutar ./scripts/respaldo.sh aparece «Permission denied». ¿Cuál es la solución?", opciones: ["Asignar permiso con chmod +x scripts/respaldo.sh, o ejecutarlo con bash scripts/respaldo.sh.", "Eliminar la línea del shebang.", "Cambiar la extensión .sh por .tar.gz.", "Ejecutar el script desde el directorio /etc."], correcta: 0, bien: "Falta la x. Con bash delante, el que se ejecuta es bash y el script solo se lee.", mal: "El mensaje habla de permisos, no del contenido ni del nombre.", objetivo: 'o1' },
        { pregunta: "Un compañero escribió FECHA = $(date +%F) y Bash muestra un error. ¿Cuál es la causa?", opciones: ["La sustitución de comandos $(...) no existe en Bash.", "Las variables deben escribirse siempre en minúsculas.", "El comando date no admite el formato +%F.", "Al dejar espacios alrededor del signo igual, Bash interpreta FECHA como un comando; debe escribirse FECHA=$(date +%F)."], correcta: 3, bien: "Bash separa por espacios: FECHA queda como un comando con dos argumentos.", mal: "Mira qué hay a los lados del signo igual.", objetivo: 'o1' },
        { pregunta: "Tras ejecutar ./respaldo.sh ~/proyectos/no-existe el script termina con exit 1. ¿Cómo se consulta ese código de salida y qué significa?", opciones: ["Con echo $#; significa que se enviaron cero argumentos.", "Con echo $0; significa que el script terminó correctamente.", "Con echo $?; un valor distinto de 0 indica que ocurrió un error.", "Con echo $1; significa que el respaldo se creó una vez."], correcta: 2, bien: "$? guarda el código de salida del último comando; solo 0 es éxito.", mal: "$# cuenta argumentos, $0 es el nombre y $1 el primer argumento.", objetivo: 'o1' },
        { pregunta: "Un estudiante ejecutó tar -cfz respaldo.tar.gz proyecto/ y obtuvo un archivo llamado «z». ¿Por qué ocurrió?", opciones: ["Porque -f toma el siguiente texto como nombre del archivo; la f debe ser la última letra del bloque (-czf).", "Porque la opción -c solo funciona con carpetas vacías.", "Porque tar no puede comprimir con gzip.", "Porque faltó la opción --exclude."], correcta: 0, bien: "En -cfz, lo que sigue a la f es la z, y tar la toma como nombre del archivo.", mal: "La opción f espera un nombre justo después. ¿Qué tiene pegado en -cfz?", objetivo: 'o2' },
        { pregunta: "En tar -czf respaldo.tar.gz -C /etc nginx, ¿qué efecto tiene la opción -C /etc?", opciones: ["Comprime el respaldo con el nivel máximo de compresión.", "Copia el archivo de configuración al directorio /etc.", "Excluye del respaldo la carpeta /etc.", "Cambia al directorio /etc antes de operar, de modo que el respaldo guarde rutas relativas (nginx/...) en lugar de /etc/nginx/...."], correcta: 3, bien: "Al entrar primero a /etc, dentro del respaldo queda nginx/... y se puede restaurar en cualquier carpeta.", mal: "-C no comprime ni excluye: es como hacer cd antes de empezar.", objetivo: 'o2' },
        { pregunta: "Vas a ejecutar rsync -a --delete origen/ destino/. ¿Qué precaución debes tomar antes de ejecutarlo de verdad?", opciones: ["Añadir la opción -z para que no se borre nada.", "Probarlo primero con --dry-run y revisar la salida, porque --delete elimina del destino lo que ya no existe en el origen.", "Ejecutarlo siempre con sudo.", "Quitar la barra final del origen para que sea más seguro."], correcta: 1, bien: "--dry-run muestra lo que se copiaría y se borraría, sin hacer cambios.", mal: "Con --delete puedes perder archivos del destino. ¿Cómo lo ves antes de que ocurra?", objetivo: 'o2' },
        { pregunta: "¿Qué hace find ~/respaldos -maxdepth 1 -type f -name 'tienda-web_*.tar.gz' -mtime +7 -delete?", opciones: ["Elimina todas las carpetas de ~/respaldos.", "Lista los respaldos de los últimos 7 días sin borrarlos.", "Elimina los archivos de respaldo de tienda-web modificados hace más de 7 días, sin entrar en subcarpetas.", "Comprime con gzip los respaldos de tienda-web."], correcta: 2, bien: "-mtime +7 filtra por antigüedad, -maxdepth 1 evita subcarpetas y -delete borra lo encontrado.", mal: "Lee cada condición por separado y mira cuál es la acción final.", objetivo: 'o3' },
        { pregunta: "¿Por qué find ~/respaldos -delete -name '*.tar.gz' es peligroso?", opciones: ["Porque find evalúa las expresiones de izquierda a derecha y -delete borra todo antes de filtrar por nombre; -delete debe ir al final.", "Porque -name no admite comillas simples.", "Porque -delete solo funciona con directorios.", "Porque find no puede recorrer la carpeta ~/respaldos."], correcta: 0, bien: "Sin filtro delante, -delete se aplica a todo lo que find recorre.", mal: "El orden importa: ¿qué se evalúa primero, el nombre o el borrado?", objetivo: 'o3' },
        { pregunta: "Con archivo=\"hero-banner.WEBP\", ¿qué producen ${archivo##*.} y ${archivo,,}?", opciones: ["hero-banner y HERO-BANNER.WEBP.", ".WEBP y hero.banner.webp.", "hero-banner.WEBP y WEBP.", "WEBP (la extensión) y hero-banner.webp (todo en minúsculas)."], correcta: 3, bien: "##*. quita todo hasta el último punto y ,, pasa a minúsculas.", mal: "## quita texto del comienzo y ,, cambia mayúsculas por minúsculas.", objetivo: 'o3' },
        { pregunta: "En el script organizar.sh, ¿qué ocurre con un archivo cuya extensión no aparece en ningún patrón del case, como notas.txt?", opciones: ["Se elimina del origen.", "Coincide con el caso por defecto *) y se mueve a la carpeta otros/ para revisión manual.", "El script se detiene con un error.", "Se mueve a la carpeta img/ por defecto."], correcta: 1, bien: "*) atrapa todo lo que no coincidió antes; organizar.sh lo manda a otros/.", mal: "Repasa la última opción del case en organizar.sh.", objetivo: 'o3' },
        { pregunta: "Quieres las cinco IP con más peticiones en access.log. ¿Qué error produce omitir el primer sort en awk '{print $1}' log | sort | uniq -c | sort -rn | head -n 5?", opciones: ["uniq solo agrupa líneas iguales consecutivas; sin ordenar antes, el conteo sale fragmentado e incorrecto.", "awk deja de imprimir la primera columna.", "head muestra las líneas en orden alfabético.", "No ocurre ningún error: el resultado es idéntico."], correcta: 0, bien: "sort junta las IP iguales para que uniq -c las cuente completas.", mal: "uniq compara cada línea solo con la anterior.", objetivo: 'o1' },
        { pregunta: "Al revisar la memoria con free -h, ¿qué columna indica realmente cuánta RAM queda disponible para las aplicaciones?", opciones: ["free, porque muestra la memoria sin usar.", "shared, porque muestra la memoria compartida.", "used, porque indica lo que falta por usar.", "available, porque Linux usa la RAM libre como caché y la libera cuando se necesita."], correcta: 3, bien: "available incluye la caché que Linux puede liberar; free no la cuenta.", mal: "Linux aprovecha la RAM libre como caché: la columna free se queda corta.", objetivo: 'o1' },
        { pregunta: "¿Cuándo se ejecuta la tarea de cron 0 */6 * * * /home/estudiante/scripts/diagnostico.sh?", opciones: ["Una vez al día, a las 6:00 a. m.", "Cada seis minutos.", "Cada seis horas, en el minuto 0 de la hora (00:00, 06:00, 12:00 y 18:00).", "Solo los días 6 de cada mes."], correcta: 2, bien: "0 fija el minuto y */6 significa cada seis horas.", mal: "*/6 está en el segundo campo, que es el de la hora.", objetivo: 'o4' },
        { pregunta: "Un script funciona en la terminal pero falla en cron y no queda ningún mensaje. ¿Qué medidas corresponden?", opciones: ["Usar rutas relativas con ~ y quitar el permiso de ejecución.", "Programarlo cada minuto para que cron lo reintente.", "Usar rutas absolutas, invocar herramientas con su ruta completa (which node) y guardar la salida con >> archivo.log 2>&1.", "Escribir el script sin shebang para que cron lo interprete mejor."], correcta: 2, bien: "cron tiene un entorno reducido: las rutas absolutas evitan fallos y 2>&1 deja los errores en el log.", mal: "Si no hay mensaje, primero hay que guardarlo. ¿Y sabrá cron dónde está cada programa?", objetivo: 'o4' }
    ];

    function alClic(b) {
        const pieza = b.closest('[data-pieza]');
        if (pieza) return tocar(pieza);
        const caja = b.closest('[data-comprueba]');
        if (caja) comprobar(b, caja);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.from($$('.portada .tarjeta', slide), { y: -120, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(1.4)', delay: .2 }))
        },
        acciones: {},
        alClic,
        alIniciar: () => {
            // Quien ya había terminado una misión conserva su insignia (antes las dos compartían el mismo nombre)
            ['1', '2'].forEach(n => { if (estado.misiones['m' + n]) estado.insignias['mision' + n] = true; });
            guardar(); refrescarProgreso();
        },
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡El servidor se cuida solo con tus scripts!' } }
    });

    document.addEventListener('click', e => { const b = e.target.closest('[data-opcion]'); if (b) explicarCaso(b); });
})();
