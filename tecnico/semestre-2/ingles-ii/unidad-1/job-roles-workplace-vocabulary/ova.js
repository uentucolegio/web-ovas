/* =========================================================
   OVA Job Roles & Workplace Vocabulary · Familia Idiomas
   (Inglés II, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/simple-present/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-job-roles-workplace-vocabulary-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 160,                                // 3 misiones (30 + 40 + 40) + 5 descubrimientos × 10
        descubrimientos: ['palabras', 'roles', 'vocab', 'presentacion', 'standup'],
        textoInsignia: 'Badge!',
        colores: ['#f4694b', '#fda98f', '#1e293b', '#22c55e', '#fb8a6e']
    });
    const { $, $$, I, mezclar, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Pronunciación: voz en inglés del navegador para los ejemplos (la lectura
       de la página la hace elens.js). */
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
       3.1 ACTIVACIÓN: las palabras de la figura 1 del OVA original
       ===================================================== */
    const PALABRAS = [
        { w: 'Developer', es: 'Desarrollador: escribe el código.', ej: 'She is a web developer.' },
        { w: 'Tester', es: 'Probador: revisa que todo funcione.', ej: 'The tester found two bugs.' },
        { w: 'Support', es: 'Soporte: ayuda a los usuarios.', ej: 'I work in technical support.' },
        { w: 'Designer', es: 'Diseñador: crea las pantallas.', ej: 'The designer is changing the colors.' },
        { w: 'Meeting', es: 'Reunión del equipo.', ej: 'We have a meeting at nine.' },
        { w: 'Deadline', es: 'Fecha límite.', ej: 'The deadline is on Friday.' },
        { w: 'Ticket', es: 'Tarea registrada en un sistema.', ej: 'I have a new ticket today.' },
        { w: 'Sprint', es: 'Periodo corto de trabajo del equipo, de una a cuatro semanas.', ej: 'Our sprint ends on Friday.' },
        { w: 'Bug', es: 'Error en el programa.', ej: 'Right now, I’m fixing a bug.' },
        { w: 'Deploy', es: 'Publicar una versión para los usuarios.', ej: 'We deploy the app on Mondays.' },
        { w: 'Documentation', es: 'Documentación: explica cómo funciona.', ej: 'I’m updating the documentation.' }
    ];
    const pal = { i: -1, vistas: new Set() };
    function pintarPalabras() {
        $('[data-palabras]').innerHTML = PALABRAS.map((p, i) => `<button type="button" data-palabra="${i}" aria-pressed="${i === pal.i}">${p.w}</button>`).join('');
        $('[data-palabras-cuenta]').textContent = `${pal.vistas.size} de ${PALABRAS.length} palabras exploradas`;
    }
    function elegirPalabra(boton) {
        pal.i = +boton.dataset.palabra; pal.vistas.add(pal.i);
        const p = PALABRAS[pal.i];
        pintarPalabras();
        $('[data-palabra-ejemplo]').textContent = p.ej;
        $('[data-palabra-chip]').innerHTML = `<b>${p.w}</b>: ${p.es}`;
        registrar(gsap.fromTo('[data-palabra-ejemplo]', { y: -14, opacity: 0 }, { y: 0, opacity: 1, duration: .4, ease: 'back.out(2)' }));
        if (pal.vistas.size === PALABRAS.length) abrirComprobacion('palabras');
    }

    /* =====================================================
       3.2 ROLES: escuchar las seis viñetas
       ===================================================== */
    const rolesOidos = new Set();
    function oirRol(boton) {
        rolesOidos.add(boton.dataset.rol);
        if (rolesOidos.size === 6) abrirComprobacion('roles');
    }

    /* =====================================================
       3.3 y 3.5 FILAS CON OPCIONES (vocabulario y stand-up)
       ===================================================== */
    const FILAS = {
        vocab: {
            datos: [
                { t: 'Fecha límite para entregar', ops: ['meeting', 'deadline', 'sprint'], r: 'deadline', exp: 'The deadline is on Friday.' },
                { t: 'Tarea registrada en un sistema', ops: ['feature', 'sprint', 'ticket'], r: 'ticket', exp: 'I have three tickets this week.' },
                { t: 'Funcionalidad de una app', ops: ['feature', 'bug', 'update'], r: 'feature', exp: 'We’re testing a new feature.' },
                { t: 'Problema o error en el código', ops: ['deadline', 'bug', 'documentation'], r: 'bug', exp: 'I’m fixing a bug in the login.' },
                { t: 'Reunión del equipo', ops: ['ticket', 'deadline', 'meeting'], r: 'meeting', exp: 'The meeting starts at nine.' },
                { t: 'Actualización o versión nueva', ops: ['update', 'bug', 'ticket'], r: 'update', exp: 'The new update is ready.' }
            ],
            fin: '¡Bien! Ya tienes las palabras que más se oyen en un equipo tech.',
            pista: 'Lee otra vez la idea en español y piensa en la reunión diaria de un equipo.'
        },
        standup: {
            datos: [
                { t: 'What’s your role?', ops: ['I’m fixing a bug.', 'I’m a back-end developer.'], r: 1, exp: 'Rol = I’m a + profesión.' },
                { t: 'What are you working on?', ops: ['Right now, I’m working on the login page.', 'I’m a designer.'], r: 0, exp: 'Tarea actual = Right now, I’m + verbo-ing.' },
                { t: 'What are you responsible for?', ops: ['I use Git.', 'I’m responsible for updating the documentation.'], r: 1, exp: 'Responsabilidad = I’m responsible for + verbo-ing.' },
                { t: 'What tools do you use?', ops: ['I use VS Code and Git.', 'The deadline is on Friday.'], r: 0, exp: 'Herramientas = I use + nombre de la herramienta.' }
            ],
            fin: '¡Listo para el stand-up! Cada pregunta tiene su frase modelo.',
            pista: '¿La respuesta habla de lo que te preguntaron: rol, tarea, responsabilidad o herramienta?'
        }
    };
    function pintarFilas(id) {
        const f = FILAS[id];
        $(`[data-${id}]`).innerHTML = f.datos.map((d, i) => `<div class="fila-ej" data-fila="${i}"><span>${d.t}</span><div>${
            d.ops.map((o, j) => `<button type="button" data-elige="${id}" data-op="${typeof d.r === 'number' ? j : o}">${o}</button>`).join('')}</div></div>`).join('');
    }
    function elegirFila(boton) {
        const id = boton.dataset.elige, f = FILAS[id];
        const fila = boton.closest('[data-fila]'), d = f.datos[+fila.dataset.fila];
        if (fila.classList.contains('bien')) return;
        $$('button', fila).forEach(b => b.classList.remove('mal'));
        const ok = String(boton.dataset.op) === String(d.r);
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ${f.pista}`;
        if (ok) gsap.fromTo(fila, { scale: 1.02 }, { scale: 1, duration: .3 });
        else gsap.fromTo(fila, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
        const bien = $$(`[data-${id}] .fila-ej.bien`).length;
        if (bien === f.datos.length) { retro(id, true, f.fin); descubrir(id, boton); }
        else retro(id, ok, `${bien} de ${f.datos.length} bien.`);
    }

    /* =====================================================
       3.4 PRESENTACIÓN: las frases modelo de la guía con cuatro roles
       ===================================================== */
    const PRESENTA = [
        { rol: 'Front-end developer', f: ['I’m a front-end developer.', 'I work on user interfaces.', 'I’m responsible for designing the forms.', 'Right now, I’m working on the login page.'] },
        { rol: 'Back-end developer', f: ['I’m a back-end developer.', 'I work on the server and the database.', 'I’m responsible for fixing bugs in the API.', 'Right now, I’m updating the database.'] },
        { rol: 'QA tester', f: ['I’m a QA tester.', 'I work on testing new features.', 'My main responsibilities are testing features and reporting bugs.', 'Right now, I’m testing the payment form.'] },
        { rol: 'Technical support', f: ['I work in technical support.', 'I help users at a clinic in Montería.', 'I’m responsible for answering tickets.', 'At the moment, we’re fixing an issue.'] }
    ];
    const pres = { i: 0, vistos: new Set() };
    function pintarPresentacion(animar) {
        $('[data-roles-pres]').innerHTML = PRESENTA.map((p, i) => `<button type="button" data-rol-pres="${i}" aria-pressed="${i === pres.i}">${p.rol}</button>`).join('');
        $('[data-presentacion]').innerHTML = PRESENTA[pres.i].f.map(l => `<span class="linea">${l}</span>`).join('');
        if (animar) {
            registrar(gsap.fromTo('[data-presentacion] .linea', { x: -18, opacity: 0 }, { x: 0, opacity: 1, duration: .35, stagger: .12, ease: 'power2.out' }));
            pres.vistos.add(pres.i);
            if (pres.vistos.size >= 3) abrirComprobacion('presentacion');
        }
    }

    /* =====================================================
       MISIONES 2 Y 3: escritura con lista de control
       (Actividad 1 y Actividad 2 de la guía)
       ===================================================== */
    const claveTexto = id => `ova-job-roles-workplace-vocabulary-texto-${id}`;
    const ROL = /\b(developer|tester|support|designer|manager|analyst|engineer|administrator|admin|architect|leader|lead|programmer|qa|scrum master|product owner)\b/;
    const VERBOS = new Set(['fix', 'test', 'update', 'deploy', 'document', 'review', 'write', 'check', 'install', 'debug', 'design', 'develop', 'code', 'run', 'report',
        'help', 'create', 'configure', 'build', 'manage', 'plan', 'maintain', 'solve', 'upload', 'download', 'merge', 'commit', 'push', 'assign', 'attend', 'schedule', 'deliver', 'program', 'analyze', 'analyse', 'monitor', 'answer',
        'restart', 'search', 'connect', 'use', 'read', 'open', 'close', 'save', 'delete', 'copy', 'verify', 'start', 'stop', 'enable', 'disable', 'improve', 'repair', 'send', 'share',
        'publish', 'explain', 'track', 'learn', 'work', 'talk', 'join', 'backup', 'optimize', 'integrate', 'assist', 'resolve', 'troubleshoot']);
    // También son sustantivos («test case», «code editor»): en una frase solo cuentan como verbo si sigue un objeto
    const AMBIGUOS = new Set(['test', 'code', 'design', 'report', 'update', 'build', 'plan', 'push', 'commit', 'program', 'schedule', 'document', 'review', 'search', 'work', 'track', 'start', 'copy', 'share', 'use']);
    const OBJETO = /^(the|a|an|new|my|our|with|on|bugs?|errors?|features?|tickets?|screens?|apps?|users?|documentation|databases?)$/;
    function esVerbo(texto, conTo) {
        const [primera, segunda] = texto.split(/\s+/);
        if (!VERBOS.has(primera)) return false;
        return !segunda || conTo || !AMBIGUOS.has(primera) || OBJETO.test(segunda);
    }
    // Una entrada válida: palabra — significado — ejemplo (separadas por —, –, | o « - »)
    function entradas(texto) {
        return texto.split(/\n/).map(l => normalizar(l)).filter(Boolean).map(l => {
            const partes = l.split(/\s*[—–|]\s*|\s+-\s+/).map(p => p.trim()).filter(Boolean);
            if (partes.length < 3) return null;
            const palabra = partes[0].replace(/^to\s+/, ''), ejemplo = partes.slice(2).join(' ');
            // El ejemplo usa la palabra si contiene la raíz (4 letras) de alguna de sus palabras
            const usa = palabra.split(/[\s-]+/).filter(w => w.length >= 2).some(w => ejemplo.includes(w.slice(0, 4)));
            const tipo = esVerbo(palabra, /^to\s/.test(partes[0])) ? 'verbo' : ROL.test(palabra) ? 'rol' : 'trabajo';
            return { palabra, tipo, usa, ingles: /[a-z]{2,}\s+[a-z]{2,}/.test(ejemplo) };
        }).filter(Boolean);
    }
    function medirM2(texto) {
        const es = entradas(texto);
        const cuenta = t => es.filter(e => e.tipo === t).length;
        const buenos = es.filter(e => e.usa && e.ingles).length;
        return [
            { req: 'entradas', n: es.length, meta: 20, ok: es.length >= 20, txt: 'palabras con sus 3 partes' },
            { req: 'roles', n: cuenta('rol'), meta: 5, ok: cuenta('rol') >= 5, txt: 'roles' },
            { req: 'trabajo', n: cuenta('trabajo'), meta: 10, ok: cuenta('trabajo') >= 10, txt: 'palabras del trabajo' },
            { req: 'verbos', n: cuenta('verbo'), meta: 5, ok: cuenta('verbo') >= 5, txt: 'verbos o tareas' },
            { req: 'ejemplos', n: buenos, meta: null, etiqueta: `${buenos}/${es.length}`, ok: es.length > 0 && buenos === es.length, txt: 'ejemplos en inglés que usen su palabra' }
        ];
    }
    function medirM3(texto) {
        const t = normalizar(texto);
        const palabras = (t.match(/[a-z0-9'-]+/g) || []).length;
        const rol = /\b(i'm|i am) an? [a-z]/.test(t) || /\bi work (in|as)\b/.test(t);
        const trabajo = /\bi work (on|with)\b/.test(t);
        const resp = (t.match(/\bresponsib/g) || []).length;
        const respItems = /\bmy (main )?responsibilities are [^.]* and /.test(t) ? 2 : 0;
        const nResp = Math.max(resp >= 2 ? 2 : resp, respItems);
        // La expresión de tiempo puede ir al inicio o al final: I'm fixing a bug right now.
        const ahora = t.split(/[.!?]/).some(o => /\b(right now|at the moment|currently)\b/.test(o) && /\b(i'm|i am|we're|we are) (currently )?[a-z]+ing\b/.test(o));
        const herramienta = /\bi use\b/.test(t);
        return [
            { req: 'palabras', n: palabras, meta: null, ok: palabras >= 90 && palabras <= 120, txt: 'palabras (de 90 a 120)' },
            { req: 'rol', n: +rol, meta: 1, ok: rol, txt: 'rol (I’m a…)' },
            { req: 'trabajo', n: +trabajo, meta: 1, ok: trabajo, txt: 'lo que haces (I work on…)' },
            { req: 'resp', n: nResp, meta: 2, ok: nResp >= 2, txt: 'responsabilidades (My responsibilities are… and… / I’m responsible for…)' },
            { req: 'ahora', n: +ahora, meta: 1, ok: ahora, txt: 'tarea actual (Right now, I’m…)' },
            { req: 'herramienta', n: +herramienta, meta: 1, ok: herramienta, txt: 'herramienta (I use…)' }
        ];
    }
    const MEDIR = { m2: medirM2, m3: medirM3 };
    const MISION_TEXTO = {
        m2: { insignia: 'glosario', xp: 40, fin: '¡Tu glosario está completo! Cópialo y entrégalo por la plataforma del curso.', recuerda: 'Formato: palabra — significado — ejemplo en inglés.' },
        m3: { insignia: 'perfil', xp: 40, fin: '¡Así te presentas en un equipo real! Copia tu texto y entrégalo.', recuerda: 'Usa las frases modelo de «Arma tu presentación».' }
    };
    function pintarControl(id) {
        const area = $(`[data-texto="${id}"]`);
        MEDIR[id](area.value).forEach(c => {
            const li = $(`[data-control="${id}"] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.etiqueta || (c.meta ? `${Math.min(c.n, c.meta)}/${c.meta}` : String(c.n));
        });
    }
    function revisarTexto(boton) {
        const id = boton.dataset.mision, cfg = MISION_TEXTO[id];
        const res = MEDIR[id]($(`[data-texto="${id}"]`).value);
        pintarControl(id);
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision(id, cfg.insignia, cfg.xp, boton);
            retro(id, true, nueva ? cfg.fin : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro(id, false, 'Te falta: ' + faltan.map(c => c.meta ? `${c.meta - Math.min(c.n, c.meta)} ${c.txt}` : c.txt).join(' · ') + '. ' + cfg.recuerda);
        }
    }
    function copiarTexto(boton) {
        const area = $(`[data-texto="${boton.dataset.mision}"]`);
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(area.value).then(listo, () => area.select());
        else area.select();
    }
    // Los cinco puntos que pide la Actividad 2, como esqueleto para completar
    const MODELO = 'I’m a … I work on … My main responsibilities are … and … I’m also responsible for … Right now, I’m … I use …';
    function usarModelo() {
        const area = $('[data-texto="m3"]');
        area.value = area.value.trim() ? area.value.replace(/\s*$/, '\n') + MODELO : MODELO;
        guardarTexto(area); area.focus();
    }
    function guardarTexto(area) {
        try { localStorage.setItem(claveTexto(area.dataset.texto), area.value); } catch { /* sin almacenamiento */ }
        pintarControl(area.dataset.texto);
    }
    function cargarTextos() {
        $$('[data-texto]').forEach(area => {
            try { area.value = localStorage.getItem(claveTexto(area.dataset.texto)) || ''; } catch { /* sin almacenamiento */ }
            pintarControl(area.dataset.texto);
            if (estado.misiones[area.dataset.texto]) retro(area.dataset.texto, true, 'Misión completada. Puedes seguir editando y copiar tu texto.');
        });
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-texto')) guardarTexto(e.target); });

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del OVA original (con la respuesta
       correcta en distintas posiciones) + 4 nuevas. Un solo objetivo (o1).
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La palabra en inglés para «fecha límite» es:', opciones: ['meeting', 'ticket', 'deadline', 'feature'], correcta: 2,
            bien: 'Correcto: «deadline» es el día u hora en que una tarea debe estar terminada.', mal: 'Repasa el vocabulario del trabajo: es el límite de tiempo para terminar una tarea.', objetivo: 'o1' },
        { pregunta: 'En un equipo tech, la palabra «ticket» se refiere a:', opciones: ['una tarea registrada en un sistema', 'una herramienta de programación', 'una reunión del equipo', 'un tipo de servidor'], correcta: 0,
            bien: 'Correcto: un ticket es una tarea, incidencia o solicitud registrada en un sistema de seguimiento.', mal: 'Piensa en los sistemas de soporte y de gestión de proyectos: allí se registran las tareas.', objetivo: 'o1' },
        { pregunta: '¿Quién prueba las funcionalidades y reporta los errores?', opciones: ['UI/UX designer', 'Back-end developer', 'Technical support', 'QA tester'], correcta: 3,
            bien: 'Correcto: el QA tester prueba features y reporta bugs.', mal: 'Busca el rol que se dedica a probar (test) antes de que la app llegue al usuario.', objetivo: 'o1' },
        { pregunta: '¿Cuál opción es la mejor presentación profesional?', opciones: ['I developer. I work code.', 'I’m develop. I’m coding.', 'I’m a developer. I work on the front end.', 'I’m a job. I’m working.'], correcta: 2,
            bien: 'Correcto: tiene un rol claro (I’m a developer) y un área de trabajo (I work on the front end).', mal: 'Una presentación profesional necesita sujeto + verbo + complemento: I’m a + rol.', objetivo: 'o1' },
        { pregunta: '¿Qué frase expresa mejor una responsabilidad?', opciones: ['My responsibilities are fixing bugs and updating documentation.', 'I’m a developer.', 'I use Git.', 'We have a meeting.'], correcta: 0,
            bien: 'Correcto: «My responsibilities are…» seguido de tareas concretas.', mal: 'Una responsabilidad dice de qué estás a cargo. Busca la expresión que lo dice.', objetivo: 'o1' },
        { pregunta: 'Completa: «I’m responsible ____ updating the documentation.»', opciones: ['of', 'for', 'to', 'on'], correcta: 1,
            bien: 'Correcto: se dice «responsible for» + verbo con -ing.', mal: 'Recuerda la frase modelo: I’m responsible ___ + verbo-ing.', objetivo: 'o1' },
        { pregunta: 'Completa: «Right now, I ________ the documentation.»', opciones: ['update', 'updates', 'updating', 'am updating'], correcta: 3,
            bien: 'Correcto: «Right now» indica una acción en progreso: am + verbo-ing.', mal: 'Con «right now» o «at the moment» se usa am/is/are + verbo-ing.', objetivo: 'o1' },
        { pregunta: 'El equipo organiza su trabajo en periodos de dos semanas. ¿Cómo se llama cada periodo?', opciones: ['ticket', 'deploy', 'bug', 'sprint'], correcta: 3,
            bien: 'Correcto: un sprint es un periodo corto de trabajo, de una a cuatro semanas.', mal: 'No es una tarea ni un error: es un periodo de trabajo. Repasa las palabras del trabajo.', objetivo: 'o1' },
        { pregunta: 'La app está lista y el equipo publica la versión para los usuarios. Completa: «We ________ the app today.»', opciones: ['deploy', 'design', 'report', 'answer'], correcta: 0,
            bien: 'Correcto: deploy es publicar una versión para los usuarios.', mal: 'Busca el verbo que significa publicar una versión.', objetivo: 'o1' }
    ];

    /* =====================================================
       COMPROBACIÓN BREVE: al terminar de explorar una lámina aparece una
       pregunta; el descubrimiento se gana al responderla bien.
       La primera opción de cada lista es la correcta (se muestran mezcladas).
       ===================================================== */
    const COMPROBAR = {
        palabras: { p: 'The ____ is on Friday. (fecha límite)', o: ['deadline', 'meeting', 'sprint'],
            exp: 'deadline: el día en que la tarea debe estar lista.', pista: 'Toca otra vez Deadline, Meeting y Sprint, y compara.' },
        roles: { p: 'Un usuario no puede entrar a su cuenta. ¿Quién lo ayuda?', o: ['Technical support', 'UI/UX designer', 'QA tester'],
            exp: 'Technical support: I help users with technical issues.', pista: 'Busca la viñeta donde alguien dice I help users.' },
        presentacion: { p: 'I\'m responsible for _____ the forms.', o: ['designing', 'design', 'to design'],
            exp: 'Después de responsible for, el verbo va con -ing: designing.', pista: 'Mira la regla: ¿cómo va el verbo después de responsible for?' }
    };
    function pintarComprobaciones() {
        $$('[data-comprobar]').forEach(caja => {
            caja.hidden = !!estado.descubrimientos[caja.dataset.comprobar];
            caja.innerHTML = `<p class="nota-mini">${I('search')} Explora la lámina: al terminar, aquí aparece una pregunta que suma 10 XP.</p>`;
        });
    }
    function abrirComprobacion(id) {
        const caja = $(`[data-comprobar="${id}"]`), d = COMPROBAR[id];
        if (caja.hidden || $('.fila-ej', caja)) return;
        caja.innerHTML = `<div class="fila-ej"><span>${d.p}</span><div>${mezclar(d.o.map((o, i) => i)).map(i => `<button type="button" data-comp="${i}">${d.o[i]}</button>`).join('')}</div></div>`;
    }
    function responderComprobacion(boton) {
        const caja = boton.closest('[data-comprobar]'), id = caja.dataset.comprobar, d = COMPROBAR[id], fila = $('.fila-ej', caja);
        const ok = boton.dataset.comp === '0';
        $$('button', fila).forEach(b => { b.classList.remove('mal'); if (ok) b.disabled = true; });
        boton.classList.add(ok ? 'ok' : 'mal');
        fila.classList.toggle('bien', ok); fila.classList.toggle('mal', !ok);
        let ex = $('.explica', fila);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; fila.appendChild(ex); }
        ex.innerHTML = ok ? `${I('check')} ${d.exp}` : `${I('lightbulb')} ${d.pista}`;
        if (ok) descubrir(id, boton);
    }

    /* =====================================================
       EVENTOS PROPIOS DEL OVA
       ===================================================== */
    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderComprobacion(b);
        if (b.dataset.oir) { voz.hablar(b.dataset.oir, b); if (b.dataset.rol !== undefined) oirRol(b); return; }
        if (b.hasAttribute('data-oir-palabra')) return pal.i >= 0 && voz.hablar(PALABRAS[pal.i].ej, b);
        if (b.hasAttribute('data-oir-presentacion')) return voz.hablar(PRESENTA[pres.i].f.join(' '), b);
        if (b.dataset.palabra !== undefined) return elegirPalabra(b);
        if (b.dataset.elige) return elegirFila(b);
        if (b.dataset.rolPres !== undefined) { pres.i = +b.dataset.rolPres; return pintarPresentacion(true); }
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.v-portada', slide), { scale: .6, rotation: -6, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: .6, stagger: .35, ease: 'back.out(1.8)', delay: .3, clearProps: 'transform' })),
            roles: slide => registrar(gsap.fromTo($$('.vineta', slide), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .45, stagger: .1, ease: 'back.out(1.6)', clearProps: 'transform,opacity' })),
            presentacion: () => pintarPresentacion(false)
        },
        acciones: { revisar: revisarTexto, copiar: copiarTexto, plantilla: usarModelo },
        alClic,
        // Al cambiar de diapositiva se calla la voz
        alEntrar: () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); },
        alIniciar: () => {
            pintarComprobaciones(); pintarPalabras(); pintarFilas('vocab'); pintarFilas('standup'); pintarPresentacion(false); cargarTextos();
        },
        quiz: {
            preguntas: QUIZ,
            mensajes: { alto: 'Great job! Ya te presentas con tu rol y entiendes el vocabulario de un equipo tech.' }
        }
    });

    /* Misiones por casos: al fallar, la pista del caso reemplaza la cuenta que escribe
       el motor (este oyente se registra después del suyo). */
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-mision-casos] [data-opcion]'), caso = b && b.closest('[data-pista]');
        if (!caso || !b.classList.contains('mal')) return;
        $(`[data-retro="${b.closest('[data-mision-casos]').dataset.misionCasos}"]`).innerHTML = `${I('lightbulb')} ${caso.dataset.pista}`;
    });
})();
