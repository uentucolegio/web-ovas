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
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { prompt: new Set(), debug: new Set() };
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
        { pregunta: "¿Qué componentes debe contener un prompt técnico completo para pedir un comando o script de Bash a una IA?", opciones: ["Saludo, tema general, ejemplo de otro lenguaje, firma y agradecimiento.", "Entorno, contexto, objetivo, restricciones y formato de salida.", "Solo el comando que se desea y el nombre del modelo de IA.", "Únicamente el mensaje de error y la hora en que ocurrió."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "¿Por qué el prompt «dame un comando para subir mi página al servidor» es un prompt débil?", opciones: ["Porque es demasiado corto para ser enviado a un modelo de IA.", "Porque la IA no puede generar comandos para servidores.", "Porque obliga al modelo a suponer la herramienta, el origen, el destino y el sistema, y la respuesta puede no ajustarse al proyecto real.", "Porque no incluye un saludo inicial ni la palabra «por favor»."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Vas a pedir ayuda a una IA con un error y tu archivo .env contiene DB_PASSWORD con la clave real. ¿Qué haces antes de enviarlo?", opciones: ["Reemplazar los datos sensibles por valores ficticios, por ejemplo DB_PASSWORD=<oculto>.", "Pegar el archivo completo para que la IA tenga todo el contexto.", "Cambiar solo el nombre del archivo a .env.txt y enviarlo igual.", "Enviar la clave real pero en un mensaje aparte."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Una IA te propone rm -rf $DIR/*. ¿Cuál es el riesgo y cuál es la alternativa más segura?", opciones: ["No hay riesgo, porque rm -rf siempre pide confirmación.", "El riesgo es que el comando sea muy lento; se resuelve usando mv.", "El riesgo es que se borre solo un archivo; se resuelve quitando la opción -r.", "Si DIR está vacía o mal escrita se convierte en rm -rf /*; se usa rm -rf \"${DIR:?}\"/*, que aborta si la variable está vacía, o se lista antes con ls."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Un script generado por IA contiene sed -i '' 's/localhost/api/' archivo y lo ejecutas en Ubuntu. ¿Qué ocurre?", opciones: ["Funciona igual que en cualquier sistema, porque sed es universal.", "Es sintaxis de macOS (BSD): en GNU/Linux falla o produce resultados inesperados; en Linux se usa sed -i 's/.../.../' archivo.", "Se crea una copia de seguridad llamada «''» automáticamente.", "Se activa la simulación y no se modifica el archivo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "La IA sugiere rsync --backup-dated y no estás seguro de que exista. ¿Cómo lo compruebas?", opciones: ["Ejecutándolo directamente sobre los archivos reales para ver qué pasa.", "Preguntándole a la misma IA si está segura de su respuesta.", "Consultando la documentación instalada, por ejemplo rsync --help | grep -- '--backup-dated' o man rsync.", "Buscando el nombre de la opción en el historial de la terminal."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Al ejecutar bash -n deploy.sh no se imprime ningún mensaje. ¿Qué significa?", opciones: ["Que la sintaxis es válida, aunque eso no garantiza que el script haga lo correcto ni que sea seguro.", "Que el script es seguro y puede ejecutarse sobre producción.", "Que el script se ejecutó correctamente y terminó sin errores.", "Que ShellCheck ya revisó el script y no encontró advertencias."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "ShellCheck reporta SC2115 sobre la línea rm -rf $BUILD_DIR/*. ¿Qué advierte?", opciones: ["Que el archivo no tiene permiso de ejecución.", "Que falta el shebang en la primera línea del script.", "Que la variable BUILD_DIR tiene un nombre demasiado largo.", "Que si BUILD_DIR llegara vacía, la orden se convertiría en rm -rf /*; se corrige con \"${BUILD_DIR:?}\"."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Quieres ver qué cambios haría rsync con --delete sin modificar nada. ¿Qué comando usas?", opciones: ["rsync -av --delete dist/ /var/www/portafolio/ con sudo, para evitar errores de permisos.", "rsync -avn --delete dist/ /var/www/portafolio/, donde -n activa el modo de simulación.", "rsync -av --delete dist/ /var/www/portafolio/ y revisar el resultado después.", "rm -rf /var/www/portafolio y volver a copiar todo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "¿Qué hace bash -x deploy.sh (o set -x dentro del script)?", opciones: ["Ejecuta el script en un contenedor aislado sin tocar el sistema.", "Revisa la sintaxis del script sin ejecutarlo.", "Imprime cada orden antes de ejecutarla, precedida de +, con las variables ya reemplazadas por sus valores.", "Elimina el script después de ejecutarlo."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "Por defecto, history no muestra la fecha ni la hora de cada orden. ¿Cómo se activan?", opciones: ["Definiendo la variable HISTTIMEFORMAT, por ejemplo export HISTTIMEFORMAT='%F %T '.", "Ejecutando history -c antes de cada comando.", "Escribiendo cada orden con un espacio al inicio.", "Reiniciando el equipo después de cada sesión."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "En el comando bash -x script.sh 2>&1 | tee -a registros/script.log, ¿para qué sirve 2>&1?", opciones: ["Para ejecutar el script dos veces seguidas.", "Para ocultar los mensajes de error del script.", "Para borrar el log anterior antes de escribir el nuevo.", "Porque la traza se escribe en la salida de errores; 2>&1 la une a la salida estándar para que ambas pasen por la tubería hacia tee."], correcta: 3, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Terminaste de verificar un script generado por IA. ¿Qué es lo recomendable para el registro de tu trabajo en el repositorio?", opciones: ["Versionar todos los logs de ejecución, porque más información siempre es mejor.", "Versionar juntos el script, el prompt y la bitácora, y agregar registros/ a .gitignore para no exponer rutas, usuarios ni variables de entorno.", "No guardar ningún registro, porque la IA recuerda lo que hizo.", "Guardar solo el script y borrar la bitácora para ahorrar espacio."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡La IA es tu copiloto y tú sigues al mando!' } }
    });
})();
