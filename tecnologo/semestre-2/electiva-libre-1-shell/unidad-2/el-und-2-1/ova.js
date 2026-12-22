/* =========================================================
   OVA Creación, copia, movimiento y eliminación de archivos · Familia Laboratorio
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'el-shell-u2-1',
        xpMax: 100,
        descubrimientos: ['crear', 'ver'],
        iconoDescubrimientos: 'search',
        colores: ['#fef08a', '#fbcfe8', '#bae6fd', '#bbf7d0', '#ddd6fe', '#7c3aed']
    });
    const { $, $$, descubrir, registrar, estado } = ova;

    const vistos = { crear: new Set(), ver: new Set() };
    function tocar(pieza) {
        pieza.classList.add('visto');
        const grupo = pieza.closest('[data-tocar]');
        if (!grupo) return;
        const id = grupo.dataset.tocar;
        vistos[id].add(pieza);
        if (vistos[id].size === $$('[data-pieza]', grupo).length) mostrarPregunta(id);
    }

    const COMPROBAR = {
        crear: {
            pregunta: 'La carpeta tienda todavía no existe. ¿Qué comando crea tienda/fotos/mochilas?',
            opciones: [
                { texto: 'mkdir tienda/fotos/mochilas', ok: false, porque: 'Sin -p falla, porque falta la carpeta tienda.' },
                { texto: 'mkdir -p tienda/fotos/mochilas', ok: true, porque: 'Con -p se crean también las carpetas intermedias que faltan.' },
                { texto: 'touch tienda/fotos/mochilas', ok: false, porque: 'touch crea archivos vacíos, no carpetas, y también necesita que la ruta exista.' }
            ]
        },
        ver: {
            pregunta: 'Un registro recibe líneas nuevas a cada momento. ¿Con qué comando lo sigues en vivo?',
            opciones: [
                { texto: 'cat', ok: false, porque: 'cat imprime lo que hay en ese instante y termina.' },
                { texto: 'head -n 5', ok: false, porque: 'head muestra solo las primeras líneas.' },
                { texto: 'tail -f', ok: true, porque: 'tail -f queda abierto y muestra cada línea nueva.' }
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
        { pregunta: "Necesitas crear un archivo vacío llamado .env en la raíz de tu proyecto para configurar variables de entorno. ¿Qué comando debes usar?", opciones: ["mkdir .env, porque crea cualquier tipo de elemento en el sistema de archivos.", "touch .env, porque crea un archivo vacío si no existe, o actualiza su fecha de modificación si ya existe.", "cp .env, porque copia un archivo de plantilla del sistema.", "mv .env, porque mueve el archivo desde el directorio del sistema."], correcta: 1, bien: "touch crea el archivo vacío si no existe. Si ya existe, solo actualiza su fecha.", mal: "mkdir crea carpetas; cp y mv necesitan un archivo de origen. Busca el que crea archivos vacíos.", objetivo: 'o1' },
        { pregunta: "Ejecutas 'mkdir src/controllers' pero la carpeta src/ todavía no existe y obtienes el error 'No such file or directory'. ¿Cómo lo resuelves con un solo comando?", opciones: ["Usando 'mkdir -r src/controllers', porque -r crea las carpetas intermedias.", "Creando primero src/ con touch y luego controllers/ con mkdir.", "Usando 'mkdir -p src/controllers', porque la opción -p crea toda la ruta de carpetas necesaria, incluso si las intermedias no existen.", "Usando 'mv src controllers', porque mv reorganiza la jerarquía de directorios."], correcta: 2, bien: "Con -p, mkdir crea src y luego controllers en la misma orden.", mal: "El problema es que falta la carpeta de arriba. Hay una opción de mkdir que crea las intermedias (parents).", objetivo: 'o1' },
        { pregunta: "Quieres respaldar la carpeta dist/ completa antes de sobrescribirla, pero ejecutas 'cp dist/ dist-backup' y falla con 'omitting directory'. ¿Por qué y cómo se corrige?", opciones: ["Porque cp no existe para carpetas; se debe usar mv dist/ dist-backup para respaldarla.", "Porque por defecto cp no copia el contenido de directorios; se corrige con 'cp -r dist/ dist-backup' usando la opción recursiva.", "Porque la carpeta está protegida por permisos; se debe ejecutar con sudo cp dist/ dist-backup.", "Porque el nombre dist-backup es inválido; se debe renombrar la copia con touch."], correcta: 1, bien: "cp necesita -r para entrar en la carpeta y copiar todo su contenido.", mal: "El mensaje dice que omitió un directorio: no es un problema de permisos ni del nombre. Falta una opción de cp.", objetivo: 'o2' },
        { pregunta: "Para renombrar un archivo en Linux se suele usar mv. ¿Por qué 'mv README.md README.old.md' lo renombra?", opciones: ["Porque mv detecta automáticamente si el destino es un nombre nuevo o una carpeta, pero internamente son operaciones distintas del sistema.", "Porque, dentro de un mismo sistema de archivos, mover y renombrar son la misma operación: ambas actualizan la ruta asociada al archivo.", "Porque mv crea una copia con el nuevo nombre y luego elimina el original automáticamente.", "Porque README.old.md es un enlace simbólico al archivo original."], correcta: 1, bien: "Los datos no se mueven: solo cambia el nombre que lleva hasta ellos. Entre discos distintos, en cambio, mv copia y después borra.", mal: "Los dos nombres están en la misma carpeta, así que no hace falta copiar nada. Piensa qué cambia: ¿los datos o la ruta?", objetivo: 'o3' },
        { pregunta: "Un compañero dice que eliminó la carpeta node_modules con 'rm -rf node_modules' y luego quiso recuperarla desde la papelera de reciclaje. ¿Qué ocurrió?", opciones: ["La carpeta está en la papelera del sistema y puede restaurarse desde la interfaz gráfica.", "rm envía los archivos a una carpeta temporal oculta llamada .trash que se vacía cada 30 días.", "rm elimina de forma permanente: no envía nada a una papelera y la operación no es reversible, salvo que exista un respaldo previo.", "La carpeta solo se ocultó y reaparecerá al reiniciar el sistema."], correcta: 2, bien: "rm no usa papelera. Solo un respaldo previo permite recuperar la carpeta.", mal: "La papelera es una función del escritorio gráfico, no de rm.", objetivo: 'o4' },
        { pregunta: "¿Qué debes hacer siempre antes de ejecutar 'rm -rf' sobre una ruta?", opciones: ["Ejecutarlo primero con sudo para asegurarte de tener los permisos suficientes.", "Verificar la ruta con ls o pwd inmediatamente antes, para confirmar que vas a eliminar exactamente lo que deseas.", "Agregar la opción -f dos veces para que el sistema pida doble confirmación.", "Nada, porque rm -rf siempre pide confirmación antes de borrar cada archivo."], correcta: 1, bien: "Con ls ves qué hay en la ruta y con pwd dónde estás. Así confirmas qué vas a borrar.", mal: "sudo y -f quitan frenos en lugar de ponerlos, y rm -rf no pregunta. ¿Cómo confirmas la ruta?", objetivo: 'o4' }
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
        quiz: { mezclarOpciones: true, preguntas: QUIZ, mensajes: { alto: '¡Manipulas el sistema de archivos con seguridad!' } }
    });
    /* Misiones: al fallar un caso, se agrega su pista a la retroalimentación del motor */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion].mal'); if (!b) return;
        const pista = b.closest('.m3-caso').dataset.pista, r = $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`);
        if (pista && r) r.append(` Pista: ${pista}`);
    });
})();
