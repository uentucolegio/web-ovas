/* =========================================================
   OVA Prompting técnico y uso responsable de IA · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u3-4',
        xpMax: 120,
        descubrimientos: ['prompt', 'debug'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar, estado, guardar, refrescarProgreso } = ova;

    const vistos = { prompt: new Set(), debug: new Set() };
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
        { pregunta: "¿Qué componentes debe contener un prompt técnico completo para pedir un comando o script de Bash a una IA?", opciones: ["Saludo, tema general, ejemplo de otro lenguaje, firma y agradecimiento.", "Entorno, contexto, objetivo, restricciones y formato de salida.", "Solo el comando que se desea y el nombre del modelo de IA.", "Únicamente el mensaje de error y la hora en que ocurrió."], correcta: 1, bien: "Con esas cinco piezas la IA no tiene que suponer nada importante.", mal: "Repasa las fichas de «Anatomía de un prompt técnico»: son cinco.", objetivo: 'o1' },
        { pregunta: "¿Por qué el prompt «dame un comando para subir mi página al servidor» es un prompt débil?", opciones: ["Porque es demasiado corto para ser enviado a un modelo de IA.", "Porque la IA no puede generar comandos para servidores.", "Porque obliga al modelo a suponer la herramienta, el origen, el destino y el sistema, y la respuesta puede no ajustarse al proyecto real.", "Porque no incluye un saludo inicial ni la palabra «por favor»."], correcta: 2, bien: "Todo lo que no dices, la IA lo supone, y puede suponer mal.", mal: "Pregúntate qué datos faltan: ¿qué servidor?, ¿qué carpeta?, ¿qué herramienta?", objetivo: 'o1' },
        { pregunta: "Vas a pedir ayuda a una IA con un error y tu archivo .env contiene DB_PASSWORD con la clave real. ¿Qué haces antes de enviarlo?", opciones: ["Reemplazar los datos sensibles por valores ficticios, por ejemplo DB_PASSWORD=<oculto>.", "Pegar el archivo completo para que la IA tenga todo el contexto.", "Cambiar solo el nombre del archivo a .env.txt y enviarlo igual.", "Enviar la clave real pero en un mensaje aparte."], correcta: 0, bien: "La IA puede ayudarte con el error sin conocer la clave real.", mal: "Lo que escribes en el chat sale de tu equipo. ¿Hace falta la clave para entender el error?", objetivo: 'o1' },
        { pregunta: "Una IA te propone rm -rf $DIR/*. ¿Cuál es el riesgo y cuál es la alternativa más segura?", opciones: ["No hay riesgo, porque rm -rf siempre pide confirmación.", "El riesgo es que el comando sea muy lento; se resuelve usando mv.", "El riesgo es que se borre solo un archivo; se resuelve quitando la opción -r.", "Si DIR está vacía o mal escrita se convierte en rm -rf /*; se usa rm -rf \"${DIR:?}\"/*, que aborta si la variable está vacía, o se lista antes con ls."], correcta: 3, bien: "${DIR:?} detiene el comando con un error si DIR está vacía o no existe.", mal: "Reemplaza $DIR por nada y lee cómo queda el comando.", objetivo: 'o2' },
        { pregunta: "Un script generado por IA contiene sed -i '' 's/localhost/api/' archivo y lo ejecutas en Ubuntu. ¿Qué ocurre?", opciones: ["Funciona igual que en cualquier sistema, porque sed es universal.", "Es sintaxis de macOS (BSD): en GNU/Linux falla o produce resultados inesperados; en Linux se usa sed -i 's/.../.../' archivo.", "Se crea una copia de seguridad llamada «''» automáticamente.", "Se activa la simulación y no se modifica el archivo."], correcta: 1, bien: "En BSD, -i pide un sufijo aparte ('' es sin copia); GNU toma ese '' como la orden de edición.", mal: "La respuesta depende del sistema: ¿de dónde viene la forma -i seguida de comillas vacías?", objetivo: 'o2' },
        { pregunta: "La IA sugiere rsync --backup-dated y no estás seguro de que exista. ¿Cómo lo compruebas?", opciones: ["Ejecutándolo directamente sobre los archivos reales para ver qué pasa.", "Preguntándole a la misma IA si está segura de su respuesta.", "Consultando la documentación instalada, por ejemplo rsync --help | grep -- '--backup-dated' o man rsync.", "Buscando el nombre de la opción en el historial de la terminal."], correcta: 2, bien: "La ayuda instalada describe exactamente la versión que tienes.", mal: "La IA puede confirmar su propio error. Busca una fuente que esté en tu equipo.", objetivo: 'o3' },
        { pregunta: "Al ejecutar bash -n deploy.sh no se imprime ningún mensaje. ¿Qué significa?", opciones: ["Que la sintaxis es válida, aunque eso no garantiza que el script haga lo correcto ni que sea seguro.", "Que el script es seguro y puede ejecutarse sobre producción.", "Que el script se ejecutó correctamente y terminó sin errores.", "Que ShellCheck ya revisó el script y no encontró advertencias."], correcta: 0, bien: "-n solo revisa la escritura: un script bien escrito también puede borrar lo que no debe.", mal: "-n no ejecuta nada ni evalúa si el script es seguro.", objetivo: 'o3' },
        { pregunta: "ShellCheck reporta SC2115 sobre la línea rm -rf $BUILD_DIR/*. ¿Qué advierte?", opciones: ["Que el archivo no tiene permiso de ejecución.", "Que falta el shebang en la primera línea del script.", "Que la variable BUILD_DIR tiene un nombre demasiado largo.", "Que si BUILD_DIR llegara vacía, la orden se convertiría en rm -rf /*; se corrige con \"${BUILD_DIR:?}\"."], correcta: 3, bien: "SC2115 avisa que la ruta puede quedar en /* si la variable está vacía.", mal: "Imagina la línea con BUILD_DIR vacía. ¿Qué borraría?", objetivo: 'o2' },
        { pregunta: "Quieres ver qué cambios haría rsync con --delete sin modificar nada. ¿Qué comando usas?", opciones: ["rsync -av --delete dist/ /var/www/portafolio/ con sudo, para evitar errores de permisos.", "rsync -avn --delete dist/ /var/www/portafolio/, donde -n activa el modo de simulación.", "rsync -av --delete dist/ /var/www/portafolio/ y revisar el resultado después.", "rm -rf /var/www/portafolio y volver a copiar todo."], correcta: 1, bien: "-n (o --dry-run) muestra lo que se copiaría y se borraría, sin hacerlo.", mal: "Busca la opción que simula. Revisar después ya es tarde.", objetivo: 'o3' },
        { pregunta: "¿Qué hace bash -x deploy.sh (o set -x dentro del script)?", opciones: ["Ejecuta el script en un contenedor aislado sin tocar el sistema.", "Revisa la sintaxis del script sin ejecutarlo.", "Imprime cada orden antes de ejecutarla, precedida de +, con las variables ya reemplazadas por sus valores.", "Elimina el script después de ejecutarlo."], correcta: 2, bien: "La traza deja ver qué valor tenía cada variable cuando se ejecutó la orden.", mal: "-x sí ejecuta el script. El que solo revisa la sintaxis es -n.", objetivo: 'o3' },
        { pregunta: "Por defecto, history no muestra la fecha ni la hora de cada orden. ¿Cómo se activan?", opciones: ["Definiendo la variable HISTTIMEFORMAT, por ejemplo export HISTTIMEFORMAT='%F %T '.", "Ejecutando history -c antes de cada comando.", "Escribiendo cada orden con un espacio al inicio.", "Reiniciando el equipo después de cada sesión."], correcta: 0, bien: "%F es la fecha y %T la hora: history las muestra delante de cada orden.", mal: "Es una variable de Bash que define el formato del tiempo.", objetivo: 'o4' },
        { pregunta: "En el comando bash -x script.sh 2>&1 | tee -a registros/script.log, ¿para qué sirve 2>&1?", opciones: ["Para ejecutar el script dos veces seguidas.", "Para ocultar los mensajes de error del script.", "Para borrar el log anterior antes de escribir el nuevo.", "Porque la traza se escribe en la salida de errores; 2>&1 la une a la salida estándar para que ambas pasen por la tubería hacia tee."], correcta: 3, bien: "tee solo recibe la salida estándar; sin 2>&1 la traza no llegaría al archivo.", mal: "2 es la salida de errores y 1 la estándar. ¿Por cuál sale la traza de -x?", objetivo: 'o4' },
        { pregunta: "Terminaste de verificar un script generado por IA. ¿Qué es lo recomendable para el registro de tu trabajo en el repositorio?", opciones: ["Versionar todos los logs de ejecución, porque más información siempre es mejor.", "Versionar juntos el script, el prompt y la bitácora, y agregar registros/ a .gitignore para no exponer rutas, usuarios ni variables de entorno.", "No guardar ningún registro, porque la IA recuerda lo que hizo.", "Guardar solo el script y borrar la bitácora para ahorrar espacio."], correcta: 1, bien: "Queda claro qué se pidió y qué se cambió, sin publicar datos privados de los logs.", mal: "Un buen registro permite repetir el proceso y no expone información del equipo.", objetivo: 'o4' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡La IA es tu copiloto y tú sigues al mando!' } }
    });

    document.addEventListener('click', e => { const b = e.target.closest('[data-opcion]'); if (b) explicarCaso(b); });
})();
