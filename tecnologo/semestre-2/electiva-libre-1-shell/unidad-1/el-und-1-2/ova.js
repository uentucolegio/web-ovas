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
    const { $, $$, descubrir, registrar, estado } = ova;

    const vistos = { cd: new Set(), trucos: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    const COMPROBAR = {
        cd: {
            pregunta: 'Estabas en /var/log y entraste a /etc/nginx. ¿Cómo vuelves a /var/log con menos teclas?',
            opciones: [
                { texto: 'cd ..', ok: false, porque: 'Eso sube a /etc, el nivel de arriba.' },
                { texto: 'cd -', ok: true, porque: 'cd - regresa al directorio en el que estabas antes, esté donde esté.' },
                { texto: 'cd ~', ok: false, porque: 'Eso te lleva a tu carpeta personal.' }
            ]
        },
        trucos: {
            pregunta: '¿Qué archivos lista ls foto?.jpg?',
            opciones: [
                { texto: 'foto1.jpg y foto2.jpg', ok: true, porque: 'El signo ? reemplaza exactamente un carácter.' },
                { texto: 'foto.jpg y foto10.jpg', ok: false, porque: 'foto.jpg no tiene ningún carácter en ese lugar y foto10.jpg tiene dos.' },
                { texto: 'Todos los .jpg', ok: false, porque: 'Para eso se usa el asterisco: ls *.jpg.' }
            ]
        }
    };
    /* Al explorar todas las fichas aparece una pregunta; el descubrimiento (y su XP) llega al acertar */
    function mostrarPregunta(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (!caja || caja.dataset.lista) return;
        caja.dataset.lista = '1';
        caja.innerHTML = `<p><b>Comprueba:</b> ${COMPROBAR[id].pregunta}</p><div class="comprueba-opciones">${COMPROBAR[id].opciones.map((o, n) => `<button type="button" class="btn btn-suave" data-comprobar="${n}">${o.texto}</button>`).join('')}</div><p class="retro"></p>`;
    }
    function comprobar(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.classList.contains('resuelta')) return;
        const o = COMPROBAR[id].opciones[+boton.dataset.comprobar], r = $('.retro', caja);
        $$('button', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(o.ok ? 'ok' : 'mal');
        r.className = 'retro ' + (o.ok ? 'ok' : 'mal');
        r.textContent = o.ok ? `¡Correcto! ${o.porque}` : `Todavía no. ${o.porque} Inténtalo otra vez.`;
        if (o.ok) { caja.classList.add('resuelta'); descubrir(id, boton); }
    }

    // Quien ya había terminado una misión conserva su insignia con el identificador nuevo
    ['1', '2'].forEach(n => { if (estado.misiones['m' + n]) estado.insignias['mision' + n] = true; });

    /* EVALUACIÓN: preguntas del OVA original */
    const QUIZ = [
        { pregunta: "Andrés administra el sitio web de una pizzería de Montería. En el servidor escribe pwd. La salida es: /home/andres/proyectos/pizzeria-web/frontend-nextjs ¿Qué tipo de ruta es esta y por qué?", opciones: ["Es una ruta relativa, porque parte desde el directorio del usuario andres.", "Es una ruta absoluta, porque comienza desde la raíz del sistema (/).", "Es una ruta de red, porque contiene el nombre del proyecto.", "Es una ruta simbólica, porque apunta a un enlace del servidor."], correcta: 1, bien: "Empieza en /, la raíz, así que es absoluta: sirve desde cualquier lugar. pwd siempre muestra rutas absolutas.", mal: "Mira el primer carácter de la salida: ¿desde dónde parte la ruta?", objetivo: 'o1' },
        { pregunta: "Andrés ejecuta cd /var/www/tienda y luego usa pwd y pwd -P. La salida de pwd es /var/www/tienda, pero pwd -P muestra /srv/apps/tienda/releases/2026-06-30. ¿Qué indica esto?", opciones: ["El comando pwd tiene un error y muestra información incorrecta.", "/var/www/tienda es un enlace simbólico que apunta a la ruta física /srv/apps/tienda/releases/2026-06-30.", "El servidor tiene dos versiones de la misma carpeta almacenadas en distintos discos.", "pwd -P siempre muestra la carpeta del administrador del sistema."], correcta: 1, bien: "pwd conserva el nombre del enlace por el que entraste; pwd -P muestra la carpeta física a la que apunta.", mal: "La opción -P pide la ruta física. Si no coincide con la de pwd, entraste por un acceso directo a otra carpeta.", objetivo: 'o1' },
        { pregunta: "Andrés está en /home/andres/proyectos/pizzeria-web y ejecuta ls -lah. En la salida aparece un archivo llamado .env.local. ¿Qué indica el punto inicial y qué precaución se debe tener?", opciones: ["El punto indica que es un archivo del sistema; puede subirse a repositorios públicos sin problema.", "El punto indica que es un archivo oculto que puede contener claves o datos privados; no debe subirse a repositorios públicos ni compartirse en capturas.", "El punto indica que el archivo está dañado y debe eliminarse inmediatamente.", "El punto es solo una convención visual, sin efecto en la seguridad del proyecto."], correcta: 1, bien: "Los nombres que empiezan con punto quedan ocultos y solo se ven con -a. Un .env.local suele guardar claves, por eso no se publica.", mal: "El punto inicial oculta el archivo, no lo daña ni lo protege. Piensa en qué datos suele guardar un .env.", objetivo: 'o2' },
        { pregunta: "Andrés necesita alternar rápidamente entre /etc/nginx/sites-available y /var/www/pizzeria-web/current. ¿Qué comando le permite regresar al directorio anterior sin escribir la ruta completa cada vez?", opciones: ["cd / para volver siempre a la raíz del sistema.", "cd ~ para ir al directorio personal del usuario.", "cd - para regresar automáticamente al directorio en el que estaba antes.", "cd .. para subir un nivel en el árbol de directorios."], correcta: 2, bien: "cd - te devuelve al directorio anterior; si lo repites, alternas entre los dos.", mal: "La raíz, tu carpeta personal y el nivel de arriba son lugares fijos. Necesitas volver al lugar donde estabas antes.", objetivo: 'o3' },
        { pregunta: "Andrés quiere ver la estructura del proyecto frontend-nextjs sin que la pantalla se llene con el contenido de node_modules. ¿Cuál de los siguientes comandos es el más adecuado?", opciones: ["tree /home/andres/proyectos/pizzeria-web/frontend-nextjs, sin ninguna opción adicional.", "tree -L 2 /home/andres/proyectos/pizzeria-web/frontend-nextjs, para limitar la profundidad a 2 niveles.", "ls -lah /home/andres/proyectos/pizzeria-web/frontend-nextjs, porque tree no puede excluir carpetas.", "tree -a /home/andres/proyectos/pizzeria-web/frontend-nextjs, para incluir todos los archivos ocultos."], correcta: 1, bien: "-L 2 limita la profundidad a dos niveles: ves la estructura sin entrar en todo lo que hay dentro de node_modules.", mal: "Sin límite, tree recorre todo node_modules, y -a muestra todavía más. Busca la opción que limita la profundidad.", objetivo: 'o4' },
        { pregunta: "En el flujo de despliegue del proyecto pizzeria-web, Nginx lee la configuración desde una ruta específica. ¿En cuál de los siguientes directorios Linux se encontraría dicha configuración?", opciones: ["/home, porque es el directorio personal donde viven los proyectos de desarrollo.", "/var, porque contiene datos variables como logs y cachés del servidor.", "/etc, porque es el directorio donde se almacenan las configuraciones del sistema y los servicios.", "/tmp, porque los archivos temporales de Nginx se guardan allí durante el despliegue."], correcta: 2, bien: "En /etc están las configuraciones del sistema y de los servicios; la de Nginx suele estar en /etc/nginx.", mal: "/home guarda carpetas personales, /var datos que cambian y /tmp archivos temporales. ¿Cuál guarda configuración?", objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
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
    /* Misiones: al fallar un caso, se agrega su pista a la retroalimentación del motor */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion].mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista, r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        if (pista && r) r.append(` Pista: ${pista}`);
    });
})();
