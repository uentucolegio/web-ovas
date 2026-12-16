/* =========================================================
   OVA Comandos de navegación: pwd, ls, cd y tree · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u1-2',
        xpMax: 100,
        descubrimientos: ['cd', 'trucos'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, I, descubrir, registrar } = ova;

    const vistos = { cd: new Set(), trucos: new Set() };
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
        { pregunta: "Andrés está trabajando en el servidor y escribe pwd. La salida es: /home/andres/proyectos/pizzeria-web/frontend-nextjs ¿Qué tipo de ruta es esta y por qué?", opciones: ["Es una ruta relativa, porque parte desde el directorio del usuario andres.", "Es una ruta absoluta, porque comienza desde la raíz del sistema (/).", "Es una ruta de red, porque contiene el nombre del proyecto.", "Es una ruta simbólica, porque apunta a un enlace del servidor."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Andrés ejecuta cd /var/www/tienda y luego usa pwd y pwd -P. La salida de pwd es /var/www/tienda, pero pwd -P muestra /srv/apps/tienda/releases/2026-06-30. ¿Qué indica esto?", opciones: ["El comando pwd tiene un error y muestra información incorrecta.", "/var/www/tienda es un enlace simbólico que apunta a la ruta física /srv/apps/tienda/releases/2026-06-30.", "El servidor tiene dos versiones de la misma carpeta almacenadas en distintos discos.", "pwd -P siempre muestra la carpeta del administrador del sistema."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o1' },
        { pregunta: "Andrés está en /home/andres/proyectos/pizzeria-web y ejecuta ls -lah. En la salida aparece un archivo llamado .env.local. ¿Qué indica el punto inicial y qué precaución se debe tener?", opciones: ["El punto indica que es un archivo del sistema; puede subirse a repositorios públicos sin problema.", "El punto indica que es un archivo oculto que puede contener claves o datos privados; no debe subirse a repositorios públicos ni compartirse en capturas.", "El punto indica que el archivo está dañado y debe eliminarse inmediatamente.", "El punto es solo una convención visual, sin efecto en la seguridad del proyecto."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "Andrés necesita alternar rápidamente entre /etc/nginx/sites-available y /var/www/pizzeria-web/current. ¿Qué comando le permite regresar al directorio anterior sin escribir la ruta completa cada vez?", opciones: ["cd / para volver siempre a la raíz del sistema.", "cd ~ para ir al directorio personal del usuario.", "cd - para regresar automáticamente al directorio en el que estaba antes.", "cd .. para subir un nivel en el árbol de directorios."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o4' },
        { pregunta: "Andrés quiere ver la estructura del proyecto frontend-nextjs sin que la pantalla se llene con el contenido de node_modules. ¿Cuál de los siguientes comandos es el más adecuado?", opciones: ["tree /home/andres/proyectos/pizzeria-web/frontend-nextjs, sin ninguna opción adicional.", "tree -L 2 /home/andres/proyectos/pizzeria-web/frontend-nextjs, para limitar la profundidad a 2 niveles.", "ls -lah /home/andres/proyectos/pizzeria-web/frontend-nextjs, porque tree no puede excluir carpetas.", "tree -a /home/andres/proyectos/pizzeria-web/frontend-nextjs, para incluir todos los archivos ocultos."], correcta: 1, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o2' },
        { pregunta: "En el flujo de despliegue del proyecto pizzeria-web, Nginx lee la configuración desde una ruta específica. ¿En cuál de los siguientes directorios Linux se encontraría dicha configuración?", opciones: ["/home, porque es el directorio personal donde viven los proyectos de desarrollo.", "/var, porque contiene datos variables como logs y cachés del servidor.", "/etc, porque es el directorio donde se almacenan las configuraciones del sistema y los servicios.", "/tmp, porque los archivos temporales de Nginx se guardan allí durante el despliegue."], correcta: 2, bien: "¡Correcto!", mal: "Repasa esa parte del contenido.", objetivo: 'o3' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Te mueves por el árbol como un profesional!' } }
    });
})();
