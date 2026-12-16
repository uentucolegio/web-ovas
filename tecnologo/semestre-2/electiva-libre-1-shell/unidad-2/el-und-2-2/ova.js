/* =========================================================
   OVA Redireccionamiento, tuberías y filtros · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u2-2',
        xpMax: 100,
        descubrimientos: ['redir', 'filtros'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { redir: new Set(), filtros: new Set() };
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
        { pregunta: "Quieres guardar el árbol de carpetas de tu proyecto en un archivo llamado estructura.txt, reemplazando su contenido si ya existe. ¿Qué comando debes usar?", opciones: ["tree ~/proyectos/tienda-online >> estructura.txt, porque agrega el resultado al final del archivo.", "tree ~/proyectos/tienda-online > estructura.txt, porque el operador > envía la salida estándar a un archivo reemplazando su contenido.", "tree ~/proyectos/tienda-online < estructura.txt, porque el operador < escribe en el archivo.", "cat estructura.txt > tree, porque cat crea archivos nuevos."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Ejecutas 'date >> despliegues.log' cada vez que publicas una nueva versión de tu aplicación. ¿Por qué se usa >> en lugar de >?", opciones: ["Porque >> ejecuta el comando con permisos de administrador.", "Porque >> agrega la salida al final del archivo conservando el contenido existente, mientras que > lo reemplazaría por completo.", "Porque >> comprime el archivo de registro para ahorrar espacio.", "Porque >> crea una copia de seguridad automática del archivo."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "En el comando 'wc -l < access.log', ¿qué papel cumple el operador &lt;?", opciones: ["Indica que wc debe leer su información desde el archivo access.log en lugar del teclado.", "Guarda el resultado de wc dentro de access.log.", "Conecta la salida de wc con la entrada de access.log.", "Muestra el contenido de access.log en pantalla."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' },
        { pregunta: "¿Qué hace el operador | en 'find ~/proyectos/tienda-online -name \"*\" | grep \".js\"'?", opciones: ["Ejecuta los dos comandos en paralelo y compara sus resultados.", "Guarda la salida de find en un archivo temporal llamado grep.", "Conecta la salida de find con la entrada de grep, de modo que los datos fluyen directamente entre procesos sin archivos intermedios.", "Repite el comando find hasta que grep encuentre coincidencias."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Un compañero ejecuta 'grep package.json | ls' y la tubería no tiene efecto. ¿Por qué?", opciones: ["Porque ls no utiliza la entrada estándar, por lo que la tubería no tiene efecto: no se respetó el orden lógico de los comandos.", "Porque grep necesita siempre la opción -r para funcionar con tuberías.", "Porque el operador | solo funciona con archivos de registro.", "Porque package.json es un archivo protegido por el sistema."], correcta: 0, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Necesitas observar en tiempo real los errores que se van registrando en /var/log/nginx/error.log mientras pruebas tu aplicación. ¿Qué comando usas?", opciones: ["head -20 /var/log/nginx/error.log, porque muestra las primeras líneas del archivo.", "cat /var/log/nginx/error.log, porque muestra todo el contenido del archivo.", "tail -f /var/log/nginx/error.log, porque muestra las últimas líneas y monitorea los cambios del archivo continuamente.", "wc -l /var/log/nginx/error.log, porque cuenta los errores en tiempo real."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Los datos fluyen a tus órdenes!' } }
    });
})();
