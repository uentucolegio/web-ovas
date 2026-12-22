/* =========================================================
   OVA University, Digital Tools and Device Vocabulary · Familia Idiomas
   (Inglés I tecnólogo, unidad 1). Migrado del formato anterior: vocabulario
   de las infografías, estaciones de exploración, actividades y evaluación.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-university-digital-tools-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                               // 3 misiones (30 + 30 + 40) + 5 descubrimientos × 10
        descubrimientos: ['lugares', 'objetos', 'herramientas', 'dispositivos', 'acciones'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos
       (la lectura de la página la hace elens.js). */
    const voz = (() => {
        const hay = 'speechSynthesis' in window;
        let elegida = null;
        const elegir = () => { const vs = speechSynthesis.getVoices(); elegida = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null; };
        if (hay) { elegir(); speechSynthesis.addEventListener('voiceschanged', elegir); }
        return {
            hablar(texto, boton) {
                if (!hay) { if (boton) boton.title = 'Tu navegador no tiene voz en inglés'; return; }
                speechSynthesis.cancel();
                const u = new SpeechSynthesisUtterance(texto);
                u.lang = 'en-US'; u.rate = .9; if (elegida) u.voice = elegida;
                if (boton) { boton.classList.add('sonando'); u.onend = u.onerror = () => boton.classList.remove('sonando'); }
                speechSynthesis.speak(u);
            }
        };
    })();

    /* =====================================================
       CONTENIDO: vocabulario de las infografías (sin ★) y las palabras
       nuevas de las estaciones del OVA anterior (★), con su mini juego.
       Juego: filas { t, r } con opciones comunes.
       ===================================================== */
    const VOCAB = {
        lugares: {
            items: [
                ['Classroom', 'where you take your classes'], ['Computer lab', 'where you practice with computers'], ['Library', 'where you borrow books and study quietly'],
                ['Cafeteria', 'where you eat and drink'], ['Office', 'where teachers and staff work'], ['Auditorium', 'a big room for talks and events'],
                ['Parking lot', 'where you leave your car or motorcycle'], ['Campus', 'the land and buildings of the university'],
                ['Dean\'s Office', 'where the dean manages the academic program', 1], ['Registrar\'s Office', 'where you handle enrollment, grades and official documents', 1],
                ['Health Center', 'where you go if you feel sick', 1], ['Gymnasium', 'where students practice sports', 1],
                ['Bookstore', 'where you buy textbooks and school supplies', 1], ['Student lounge', 'a place to relax and chat between classes', 1]
            ],
            opciones: [['registrar', 'Registrar\'s Office'], ['salud', 'Health Center'], ['libreria', 'Bookstore']],
            filas: [{ t: 'You study at the University of Córdoba and need to update your enrollment.', r: 'registrar' }, { t: 'You feel sick and need to see a doctor.', r: 'salud' }, { t: 'You need to buy your textbooks for the semester.', r: 'libreria' }],
            mal: 'Lee otra vez qué se hace en cada lugar.'
        },
        objetos: {
            items: [
                ['Pen', 'to write with ink'], ['Pencil', 'to write or draw; you can erase it'], ['Notebook', 'paper to take notes'], ['Marker', 'to write on the whiteboard'],
                ['Whiteboard', 'the white board at the front of the classroom'], ['Desk', 'the table where you work'], ['Chair', 'where you sit'],
                ['ID card', 'the card that shows who you are'], ['Textbook', 'the book of the course'],
                ['Eraser', 'used to remove pencil marks', 1], ['Ruler', 'used to measure or draw straight lines', 1], ['Highlighter', 'used to mark important text in a bright color', 1],
                ['Stapler', 'used to join sheets of paper together', 1], ['Sticky notes', 'small papers with adhesive for quick reminders', 1], ['Planner', 'used to write down assignments and important dates', 1]
            ],
            opciones: [['utensilio', 'School supply'], ['mueble', 'Classroom furniture']],
            filas: [{ t: 'Eraser', r: 'utensilio' }, { t: 'Desk', r: 'mueble' }, { t: 'Highlighter', r: 'utensilio' }, { t: 'Chair', r: 'mueble' }],
            mal: 'Furniture son los muebles grandes del salón; supplies, los útiles que llevas contigo.'
        },
        herramientas: {
            items: [
                ['Email', 'to send and receive messages'], ['Browser', 'the program to open websites'], ['Search engine', 'a website to find information'],
                ['Cloud storage', 'to save files online'], ['Learning platform', 'where you find your courses and activities'], ['Video conference', 'a meeting by video on the internet'],
                ['Password', 'the secret word to enter an account'], ['Username', 'the name of your account'], ['File', 'a document saved on a device'], ['Folder', 'a place to organize files'],
                ['Repository', 'an online space to store and share code with a team', 1], ['Version control', 'a system to track changes in your code', 1],
                ['Messaging app', 'for quick team communication, like Slack or Teams', 1], ['Notification', 'an alert about something new', 1], ['Dashboard', 'a screen with a summary of information', 1]
            ],
            opciones: [['repo', 'In a repository'], ['escritorio', 'In a folder on their desktop only'], ['correo', 'In their email']],
            filas: [{ t: 'Where do developers usually store and share their code with a team?', r: 'repo' }],
            mal: 'Piensa en el espacio en línea que guarda el código del equipo.'
        },
        dispositivos: {
            items: [
                ['Laptop', 'a portable computer'], ['Desktop', 'a computer that stays on a desk'], ['Tablet', 'a flat touch-screen device'], ['Smartphone', 'a mobile phone with apps'],
                ['Keyboard', 'input: to type'], ['Mouse', 'input: to point and click'], ['Monitor', 'output: the screen'], ['Webcam', 'input: a camera for video calls'],
                ['Headphones', 'output: to listen'], ['USB flash drive', 'storage: a small portable memory'],
                ['External hard drive', 'storage: extra copies of your files', 1], ['Router', 'connects your devices to the internet', 1], ['Printer', 'output: paper copies of documents', 1], ['Second monitor', 'output: an extra screen', 1]
            ],
            opciones: [['input', 'Input'], ['output', 'Output'], ['storage', 'Storage']],
            filas: [{ t: 'Keyboard', r: 'input' }, { t: 'Mouse', r: 'input' }, { t: 'Monitor', r: 'output' }, { t: 'Headphones', r: 'output' }, { t: 'USB flash drive', r: 'storage' }],
            mal: 'Input da órdenes, output muestra o suena, storage guarda.'
        },
        acciones: {
            items: [
                ['App', 'a program you use on a device'], ['Website', 'a group of pages on the internet'], ['Download', 'to get a file from the internet'], ['Upload', 'to send a file to the internet'],
                ['Save', 'to keep your work'], ['Open', 'to start a file or app'], ['Close', 'to finish using a file or app'], ['Click', 'to press the mouse button'],
                ['Type', 'to write with the keyboard'], ['Search', 'to look for information'],
                ['Install', 'to set up a new app on your device', 1], ['Update', 'to get the newest version of an app', 1], ['Delete', 'to remove a file or app completely', 1],
                ['Drag and drop', 'to move an item by clicking, holding and releasing', 1], ['Log in / Log out', 'to start or end a session on a platform', 1]
            ],
            opciones: [['install', 'Install'], ['logout', 'Log out'], ['restart', 'Restart'], ['delete', 'Delete']],
            filas: [{ t: 'Which action safely closes your session on a platform?', r: 'logout' }],
            mal: 'Cerrar sesión es el contrario de log in.'
        }
    };
    const oidas = {};
    function pintarVocab() {
        Object.entries(VOCAB).forEach(([k, v]) => {
            oidas[k] = new Set();
            $(`[data-vocab="${k}"] [data-vocab-lista]`).innerHTML = v.items.map(([w, , nueva], i) => `<button type="button" data-palabra="${k}-${i}"${nueva ? ' class="nueva"' : ''}>${nueva ? '★ ' : ''}${w}</button>`).join('');
            const ops = v.filas.length === 1 ? mezclar(v.opciones) : v.opciones;
            $(`[data-juego="${k}"]`).innerHTML = v.filas.map((f, i) => `<div class="fila-ej" data-fila-juego="${k}-${i}"><span>${f.t}</span><div>${ops.map(([id, n]) => `<button type="button" data-elige="${id}">${n}</button>`).join('')}</div></div>`).join('');
        });
    }
    function oirPalabra(boton) {
        const [k, i] = boton.dataset.palabra.split('-'), [w, def] = VOCAB[k].items[+i];
        oidas[k].add(+i); boton.classList.add('oido');
        $(`[data-vocab="${k}"] [data-vocab-def]`).innerHTML = `<b>${w}</b>: ${def}.`;
        voz.hablar(w.replace(' / ', ', '), boton);
        revisarVocab(k, boton);
    }
    function elegirJuego(boton) {
        const fila = boton.closest('[data-fila-juego]'), [k, i] = fila.dataset.filaJuego.split('-'), f = VOCAB[k].filas[+i];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = boton.dataset.elige === f.r;
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        retro(k, ok, ok ? 'Correct!' : `Not quite. ${VOCAB[k].mal}`);
        revisarVocab(k, boton);
    }
    function revisarVocab(k, boton) {
        const juego = $$(`[data-juego="${k}"] .fila-ej.bien`).length === VOCAB[k].filas.length;
        const meta = 6, n = oidas[k].size;
        if (juego && n >= meta) { retro(k, true, '¡Excelente! Descubrimiento completo.'); descubrir(k, boton); }
        else if (juego) retro(k, true, `Correct! Ahora escucha ${meta - n} palabra${meta - n === 1 ? '' : 's'} más.`);
    }

    /* =====================================================
       MISIÓN 1: el motor resuelve los casos; aquí se suma la
       explicación de cada situación (data-porque)
       ===================================================== */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'); if (!b) return;
        const caso = b.closest('.m3-caso'), id = b.closest('[data-mision-casos]').dataset.misionCasos;
        setTimeout(() => {
            const r = $(`[data-retro="${id}"]`);
            if (r && caso.dataset.porque && b.classList.contains('ok')) r.insertAdjacentHTML('beforeend', ` <span class="porque">${I('lightbulb')} ${caso.dataset.porque}</span>`);
        }, 0);
    });

    /* =====================================================
       MISIÓN 2 Y MISIÓN 3 · PASO 1: etiquetar imágenes
       (actividades 2 y 3 del OVA anterior)
       ===================================================== */
    const ETIQUETAS = {
        escritorio: ['Laptop', 'Headphones', 'Keyboard', 'Mouse', 'Smartphone', 'Webcam', 'Backpack', 'Notebook', 'Monitor', 'USB flash drive'],
        pantalla: ['Tab', 'Address bar', 'Window controls', 'Toolbar (icons)', 'Navigation menu', 'Scroll bar', 'Search box', 'Taskbar', 'Notification area']
    };
    const clavePaso1 = 'ova-university-digital-tools-pantalla';
    const paso1Hecho = () => { try { return localStorage.getItem(clavePaso1) === '1'; } catch { return false; } };
    function pintarEtiquetas(tipo, hecho) {
        const resp = ETIQUETAS[tipo], banco = [...resp].sort();
        $(`[data-etiquetas="${tipo}"]`).innerHTML = resp.map((r, i) => `<label class="etiqueta-fila${hecho ? ' bien' : ''}"><b>${i + 1}</b><select data-etiqueta="${tipo}-${i}" aria-label="Objeto ${i + 1}"${hecho ? ' disabled' : ''}><option value="">— elige —</option>${banco.map(w => `<option${hecho && w === r ? ' selected' : ''}>${w}</option>`).join('')}</select></label>`).join('');
    }
    function comprobarEtiquetas(tipo) {
        const resp = ETIQUETAS[tipo];
        let bien = 0;
        resp.forEach((r, i) => {
            const sel = $(`[data-etiqueta="${tipo}-${i}"]`), ok = sel.value === r;
            sel.closest('label').classList.toggle('bien', ok); sel.closest('label').classList.toggle('mal', !ok && sel.value !== '');
            if (ok) bien++;
        });
        return [bien, resp.length];
    }
    function comprobarEscritorio(boton) {
        if (estado.misiones.m2) return;
        const [bien, total] = comprobarEtiquetas('escritorio');
        if (bien === total) {
            $$('[data-etiquetas="escritorio"] select').forEach(s => { s.disabled = true; });
            const nueva = completarMision('m2', 'etiquetador', 30, boton);
            retro('m2', true, nueva ? '¡Diez de diez! Ya nombras todo tu equipo de estudio.' : '¡Correcto! Ya habías completado esta misión.');
        } else retro('m2', false, `Tienes ${bien} de ${total}. Pista: el número 6 está encima del monitor y el 10 es muy pequeño.`);
    }
    function comprobarPantalla() {
        if (paso1Hecho() || estado.misiones.m3) return;
        const [bien, total] = comprobarEtiquetas('pantalla');
        if (bien === total) {
            try { localStorage.setItem(clavePaso1, '1'); } catch { /* sin almacenamiento */ }
            $$('[data-etiquetas="pantalla"] select').forEach(s => { s.disabled = true; });
            retro('pantalla', true, '¡Pantalla completa! Sigue con el paso 2: tu espacio de estudio.');
        } else retro('pantalla', false, `Tienes ${bien} de ${total}. Pista: la barra de abajo con los íconos es la taskbar, y la hora está en la notification area.`);
    }

    /* =====================================================
       MISIÓN 3 · PASO 2: my study space (Write and draw + Challenge + Extra)
       ===================================================== */
    const claveTexto = 'ova-university-digital-tools-texto';
    const OBJETOS = 'laptops?|desktops?|tablets?|smartphones?|phones?|cell ?phones?|keyboards?|mouse|mice|monitors?|webcams?|headphones|usb( flash drive)?|flash drives?|hard drives?|routers?|printers?|pens?|pencils?|notebooks?|markers?|whiteboards?|desks?|chairs?|id cards?|textbooks?|erasers?|rulers?|highlighters?|staplers?|sticky notes|planners?|backpacks?|pencil case';
    const DIGITAL = 'emails?|browsers?|search engines?|cloud( storage)?|learning platforms?|platforms?|video ?conferences?|video calls?|passwords?|usernames?|files?|folders?|repositor(y|ies)|version control|messaging apps?|notifications?|dashboards?|apps?|websites?|download|upload|save|install|update|delete|drag and drop|log in|log out|search|taskbar|tabs?|address bar|scroll bar|search box|toolbar';
    const LUGARES = 'classrooms?|computer labs?|library|cafeteria|office|auditorium|parking lot|campus|gym(nasium)?|bookstore|student lounge|health center|registrar';
    const cuenta = (v, lista) => new Set((v.match(new RegExp(`\\b(${lista})\\b`, 'g')) || []).map(w => w.replace(/s$/, ''))).size;
    function medirTexto() {
        const t = $('[data-rutina]').value, v = normalizar(t);
        const frases = (t.match(/[^.!?]+[.!?]?/g) || []).filter(s => s.trim().split(/\s+/).length >= 3);
        const r = { oraciones: [frases.length, 5], dispositivos: [cuenta(v, OBJETOS), 3], digital: [cuenta(v, DIGITAL), 2], lugar: [Math.min(1, cuenta(v, LUGARES)), 1] };
        Object.entries(r).forEach(([k, [n, meta]]) => {
            $(`[data-req="${k}"]`).classList.toggle('cumple', n >= meta);
            $(`[data-req-valor="${k}"]`).textContent = `${Math.min(n, meta)}/${meta}`;
        });
        return r;
    }
    function errorTexto(v) {
        let m;
        if ((m = v.match(/\ban (laptop|mouse|keyboard|monitor|tablet|smartphone|webcam|notebook|pen|pencil|ruler|stapler|printer|router|computer|desk|chair|backpack|planner|marker|textbook|password|folder|file)\b/))) return `Antes de un sonido de consonante va «a»: a ${m[1]}, no an ${m[1]}.`;
        if ((m = v.match(/\ba (eraser|app|email|e-mail|external|id card|office|auditorium|old|important)\b/))) return `Antes de un sonido de vocal va «an»: an ${m[1]}, no a ${m[1]}.`;
        if ((m = v.match(/\b(two|three|four|five|six|many|some|several) (laptop|monitor|pen|pencil|notebook|marker|book|textbook|app|file|folder|tab|device|tool|chair|desk|screen)\b/))) return `Con ${m[1]} el sustantivo va en plural: ${m[1]} ${m[2]}s.`;
        if ((m = v.match(/\ba (pens|pencils|books|markers|notebooks|apps|files|folders|devices|tools)\b/))) return `Después de «a» va el singular: a ${m[1].replace(/s$/, '')}.`;
        if (/\b(informations|softwares|hardwares|equipments)\b/.test(v)) return 'Information, software, hardware y equipment no llevan -s: some information, some software.';
        return '';
    }
    function revisarTexto(boton) {
        const r = medirTexto(), v = normalizar($('[data-rutina]').value);
        if (!paso1Hecho() && !estado.misiones.m3) { retro('m3', false, 'Primero completa el paso 1: las partes de la pantalla (lámina anterior).'); return; }
        const falta = Object.entries(r).filter(([, [n, meta]]) => n < meta).map(([k]) => k);
        if (falta.length) {
            const pistas = { oraciones: 'escribe al menos 5 oraciones', dispositivos: 'nombra 3 dispositivos u objetos (laptop, mouse, notebook…)', digital: 'menciona 2 herramientas o acciones digitales (email, download, taskbar…)', lugar: 'nombra un lugar de la universidad (library, computer lab…)' };
            retro('m3', false, `Te falta: ${falta.map(k => pistas[k]).join('; ')}.`);
            return;
        }
        const error = errorTexto(v);
        if (error) { retro('m3', false, error); return; }
        const nueva = completarMision('m3', 'usuario', 40, boton);
        retro('m3', true, nueva ? '¡Descripción lista! Cópiala y entrégala por la plataforma del curso.' : '¡Todo en orden! Ya habías completado esta misión.');
    }
    function copiarTexto(boton) {
        const t = $('[data-rutina]').value.trim(), original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(listo, () => {});
    }
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-rutina]')) return;
        try { localStorage.setItem(claveTexto, e.target.value); } catch { /* sin almacenamiento */ }
        medirTexto();
    });
    function cargarTexto() {
        try { $('[data-rutina]').value = localStorage.getItem(claveTexto) || ''; } catch { /* sin almacenamiento */ }
        medirTexto();
        if (estado.misiones.m3) retro('m3', true, 'Misión completada. Puedes copiar tu texto.');
    }

    /* =====================================================
       EVALUACIÓN: las 6 preguntas del OVA anterior (opciones mezcladas)
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Where do students usually go to borrow books and study quietly?', opciones: ['Library', 'Cafeteria', 'Parking Lot', 'Auditorium'], correcta: 0,
            bien: 'Correcto: the library.', mal: 'Los libros se prestan en la library.', objetivo: 'o1' },
        { pregunta: 'Which of these is an input device (used to give commands to the computer)?', opciones: ['Mouse', 'Monitor', 'Headphones', 'Printer'], correcta: 0,
            bien: 'Correcto: el mouse da órdenes.', mal: 'Input da órdenes al computador: el mouse.', objetivo: 'o1' },
        { pregunta: 'What do you call the action of getting a file FROM the internet to your device?', opciones: ['Download', 'Upload', 'Save', 'Search'], correcta: 0,
            bien: 'Correcto: download.', mal: 'Traer un archivo desde internet es download; enviarlo es upload.', objetivo: 'o2' },
        { pregunta: 'Which word means «a program you can use on a device»?', opciones: ['App', 'Website', 'Folder', 'File'], correcta: 0,
            bien: 'Correcto: an app.', mal: 'Un programa que usas en un dispositivo es una app.', objetivo: 'o1' },
        { pregunta: 'If you want extra copies of your files outside your laptop, which of these would you use?', opciones: ['USB flash drive', 'Webcam', 'Router', 'Monitor'], correcta: 0,
            bien: 'Correcto: es un dispositivo de almacenamiento.', mal: 'Para guardar copias necesitas storage: una USB flash drive.', objetivo: 'o2' },
        { pregunta: 'Which action safely closes your session on a platform?', opciones: ['Log out', 'Install', 'Restart', 'Delete'], correcta: 0,
            bien: 'Correcto: log out.', mal: 'Para cerrar sesión: log out.', objetivo: 'o2' }
    ];

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.palabra !== undefined) return oirPalabra(b);
        if (b.dataset.elige !== undefined) return elegirJuego(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' }))
        },
        acciones: { etiquetas: comprobarEscritorio, pantalla: comprobarPantalla, 'revisar-rutina': revisarTexto, 'copiar-rutina': copiarTexto },
        alClic,
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarVocab();
            pintarEtiquetas('escritorio', !!estado.misiones.m2);
            pintarEtiquetas('pantalla', paso1Hecho() || !!estado.misiones.m3);
            if (paso1Hecho() || estado.misiones.m3) retro('pantalla', true, 'Paso 1 completo. Sigue con el paso 2: tu espacio de estudio.');
            if (estado.misiones.m2) retro('m2', true, 'Misión completada: el escritorio está etiquetado.');
            cargarTexto();
        },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: 'Great job! Ya usas el vocabulario de la universidad y la tecnología en inglés.' }
        }
    });
})();
