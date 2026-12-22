/* =========================================================
   OVA «Bases de datos y redes en la nube» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bases-de-datos-y-redes-v1',
        xpMax: 170,
        descubrimientos: ['modelos', 'clasifica', 'terminal', 'puertos', 'vpc', 'filtracion'],
        iconoDescubrimientos: 'search',
        colores: ['#0e7490', '#22d3ee', '#16a34a', '#fbbf24', '#67e8f9']
    });
    const { MOVIMIENTO, MOVIL, $, $$, I, descubrir, completarMision, retro, registrar } = ova;

    /* =====================================================
       COMPONENTES DE LA SALA (los mismos en los OVAs de esta materia)
       ===================================================== */
    const espera = ms => new Promise(r => setTimeout(r, MOVIMIENTO ? ms : 0));
    const latido = el => el && gsap.fromTo(el, { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
    const sacudir = el => el && gsap.fromTo(el, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });

    // Comprobación breve: explorar no da XP. Al terminar de explorar aparece en la misma lámina
    // la pregunta PREGUNTAS[id]; responderla bien da el descubrimiento (se puede reintentar).
    function comprobar(id, origen) {
        const q = PREGUNTAS[id], lamina = origen && origen.closest('section');
        if (!q || !lamina || ova.estado.descubrimientos[id] || $(`[data-comprueba="${id}"]`)) return;
        const caja = document.createElement('div');
        caja.className = 'comprueba'; caja.dataset.comprueba = id;
        caja.innerHTML = `<button type="button" class="btn btn-alerta comprueba-abrir" aria-expanded="${MOVIL}" aria-controls="comprueba-${id}">${I('search')} Responde y gana 10 XP</button>
            <div class="comprueba-panel" id="comprueba-${id}" role="group" aria-label="Pregunta de comprobación"${MOVIL ? '' : ' hidden'}>
                <p class="comprueba-pregunta">${q.pregunta}</p>
                <div class="comprueba-opciones"></div>
                <p class="retro" aria-live="polite"></p>
            </div>
            <span class="comprueba-aviso" role="status"></span>`;
        const abrir = $('.comprueba-abrir', caja), panel = $('.comprueba-panel', caja), r = $('.retro', caja), ops = $('.comprueba-opciones', caja);
        abrir.addEventListener('click', () => { panel.hidden = !panel.hidden; abrir.setAttribute('aria-expanded', String(!panel.hidden)); });
        ova.mezclar(q.opciones.map((texto, i) => ({ texto, ok: i === 0 }))).forEach(o => {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opcion'; b.innerHTML = o.texto;
            b.addEventListener('click', () => {
                $$('button', ops).forEach(x => x.classList.remove('mal'));
                b.classList.add(o.ok ? 'ok' : 'mal');
                r.className = 'retro ' + (o.ok ? 'ok' : 'mal'); r.innerHTML = o.ok ? q.bien : q.mal + ' Inténtalo de nuevo.';
                if (!o.ok) return;
                descubrir(id, b);
                const listo = document.createElement('button'); listo.type = 'button'; listo.className = 'btn'; listo.textContent = 'Listo';
                listo.addEventListener('click', () => caja.remove());
                $$('button', ops).forEach(x => { x.disabled = true; }); abrir.hidden = true;
                panel.appendChild(listo); listo.focus({ preventScroll: true });
            });
            ops.appendChild(b);
        });
        lamina.appendChild(caja);
        gsap.from(abrir, { scale: .7, duration: .5, ease: 'back.out(2.5)', clearProps: 'transform' });
        setTimeout(() => { $('.comprueba-aviso', caja).textContent = 'Ya puedes responder la pregunta de esta lámina para ganar 10 XP.'; }, 100);
    }

    // Tarjetas que se voltean: al ver todas las de un grupo aparece su pregunta
    function voltear(b) {
        gsap.to(b, { scaleX: 0, duration: .16, ease: 'power2.in', onComplete: () => {
            b.classList.toggle('volteada');
            gsap.to(b, { scaleX: 1, duration: .24, ease: 'back.out(2)', clearProps: 'transform' });
        } });
        b.dataset.vista = '1';
        const g = b.dataset.grupo;
        if (g && $$(`[data-grupo="${g}"]`).every(a => a.dataset.vista)) comprobar(g, b);
    }

    // Clasificar: cada fila trae data-correcta; terminar todas es un descubrimiento
    function clasificar(b) {
        const fila = b.closest('[data-correcta]'), caja = b.closest('[data-clasifica]');
        if (!fila || !caja || fila.dataset.hecha) return;
        const ok = b.dataset.clas === fila.dataset.correcta;
        fila.dataset.hecha = '1'; fila.dataset.acierto = ok ? '1' : '';
        b.classList.add(ok ? 'ok' : 'mal');
        if (ok) latido(b); else { $(`[data-clas="${fila.dataset.correcta}"]`, fila).classList.add('ok'); sacudir(fila); }
        const filas = $$('[data-correcta]', caja), hechas = filas.filter(f => f.dataset.hecha).length;
        const aciertos = filas.filter(f => f.dataset.acierto).length, fin = hechas === filas.length, id = caja.dataset.clasifica;
        retro(id, ok, `${aciertos} de ${hechas} correctas` + (fin ? (aciertos === filas.length ? ' · ¡Perfecto!' : ' · Revisa las marcadas en verde.') : ''));
        if (fin) descubrir(id, caja);
    }

    // Viaje paso a paso: <div data-viaje="id"> con li[data-paso] (data-valor opcional)
    const viajes = {};
    function viajeIr(caja, k) {
        const lis = $$('[data-paso]', caja), v = $('[data-viaje-valor]', caja);
        lis.forEach((li, i) => { li.classList.toggle('actual', i === k); li.classList.toggle('hecho', i < k); });
        if (lis[k]) gsap.fromTo(lis[k], { x: -10 }, { x: 0, duration: .35, ease: 'power2.out' });
        if (v && lis[k] && lis[k].dataset.valor !== undefined) { v.textContent = lis[k].dataset.valor; latido(v); }
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](k, caja);
    }
    function viajeFin(caja) {
        $$('[data-paso]', caja).forEach(li => { li.classList.remove('actual'); li.classList.add('hecho'); });
        comprobar(caja.dataset.viaje, caja);
    }
    function viajePaso(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        const k = Math.min(n - 1, (id in viajes ? viajes[id] : -1) + 1);
        viajes[id] = k; viajeIr(caja, k);
        if (k === n - 1) viajeFin(caja);
    }
    async function viajeTodo(b) {
        const caja = b.closest('[data-viaje]'), id = caja.dataset.viaje, n = $$('[data-paso]', caja).length;
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1';
        for (let k = 0; k < n; k++) { viajes[id] = k; viajeIr(caja, k); await espera(950); }
        delete caja.dataset.corriendo;
        viajeFin(caja);
    }
    function viajeReiniciar(b) {
        const caja = b.closest('[data-viaje]'), v = $('[data-viaje-valor]', caja);
        if (caja.dataset.corriendo) return;
        viajes[caja.dataset.viaje] = -1;
        $$('[data-paso]', caja).forEach(li => li.classList.remove('actual', 'hecho'));
        if (v) v.textContent = v.dataset.inicio;
        if (VIAJE_EXTRA[caja.dataset.viaje]) VIAJE_EXTRA[caja.dataset.viaje](-1, caja);
    }

    // Terminal con salida de ejemplo (TERMINALES[id] = { prompt, sesion: [ [comando, salida] ], fin })
    async function terminal(b) {
        const caja = b.closest('[data-terminal]'), ses = TERMINALES[caja.dataset.terminal], t = $('.terminal-cuerpo', caja);
        if (caja.dataset.corriendo) return;
        caja.dataset.corriendo = '1'; b.disabled = true; t.innerHTML = '';
        for (const [cmd, salida] of ses.sesion) {
            const linea = document.createElement('div');
            const p = document.createElement('span'); p.className = 'prompt'; p.textContent = ses.prompt;
            const c = document.createElement('span'); linea.append(p, c); t.appendChild(linea);
            for (const ch of cmd) { c.textContent += ch; await espera(18); }
            await espera(300);
            const s = document.createElement('div'); s.className = 'salida' + (salida.startsWith('!') ? ' error' : ''); s.textContent = salida.replace(/^!/, ''); t.appendChild(s);
            t.scrollTop = t.scrollHeight;
            await espera(550);
        }
        const fin = document.createElement('div'); fin.className = 'prompt'; fin.textContent = ses.fin; t.appendChild(fin);
        t.scrollTop = t.scrollHeight;
        delete caja.dataset.corriendo; b.disabled = false; b.innerHTML = `${I('rotate-ccw')} Ejecutar de nuevo`;
        comprobar(caja.dataset.terminal, b);
    }

    // Elige y lee: [data-elige="grupo:clave"] llena la ficha [data-ficha="grupo"]; al ver todas aparece su pregunta
    function elegir(b) {
        const [g, k] = b.dataset.elige.split(':'), d = FICHAS[g][k], caja = $(`[data-ficha="${g}"]`), grupo = $$(`[data-elige^="${g}:"]`);
        grupo.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.dataset.vista = '1';
        $('[data-ficha-icono]', caja).innerHTML = I(d.icono);
        $('[data-ficha-capa]', caja).textContent = d.capa;
        $('[data-ficha-nombre]', caja).textContent = d.nombre;
        $('[data-ficha-texto]', caja).innerHTML = d.texto;
        caja.classList.add('activa');
        gsap.fromTo(caja, { x: 18, opacity: .4 }, { x: 0, opacity: 1, duration: .4, ease: 'power2.out' });
        if (ELEGIR_EXTRA[g]) ELEGIR_EXTRA[g](k, b);
        if (grupo.every(x => x.dataset.vista)) comprobar(g, b);
    }

    // Misión de ordenar (ORDENAR[id] = [ [icono, texto], ... ] en el orden correcto)
    const ordenes = {};
    function ordenarIniciar(caja) {
        const id = caja.dataset.ordenar, piezas = ORDENAR[id];
        ordenes[id] = 0;
        $('.m1-ruta', caja).innerHTML = '';
        const mezcla = piezas.map((p, i) => i).sort(() => Math.random() - .5);
        $('.m1-piezas', caja).innerHTML = mezcla.map(i => `<button type="button" data-orden="${i}">${I(piezas[i][0])} ${piezas[i][1]}</button>`).join('');
    }
    function ordenarTocar(b) {
        const caja = b.closest('[data-ordenar]'), id = caja.dataset.ordenar, piezas = ORDENAR[id], n = +b.dataset.orden, k = ordenes[id];
        if (n !== k) {
            b.classList.add('mal'); setTimeout(() => b.classList.remove('mal'), 600); sacudir(b);
            retro(id, false, k ? `Todavía no. ¿Qué va después de <b>${piezas[k - 1][1]}</b>?` : 'Todavía no. ¿Con qué empieza?');
            return;
        }
        b.disabled = true;
        const ruta = $('.m1-ruta', caja);
        if (k) ruta.insertAdjacentHTML('beforeend', '<span class="flecha-ruta">→</span>');
        const ficha = document.createElement('span'); ficha.className = 'ficha-ruta'; ficha.innerHTML = `${I(piezas[n][0])} ${piezas[n][1]}`; ruta.appendChild(ficha);
        gsap.from(ficha, { scale: .4, opacity: 0, duration: .4, ease: 'back.out(2.5)' });
        ordenes[id] = k + 1;
        if (k + 1 === piezas.length) {
            const nueva = completarMision(id, caja.dataset.insignia, +caja.dataset.puntos, ficha);
            retro(id, true, nueva ? caja.dataset.fin : '¡Correcto! Ya habías completado esta misión.');
        } else retro(id, true, `${k + 1} de ${piezas.length}`);
    }

    function clicComun(b) {
        if (b.dataset.atajo) { voltear(b); return true; }
        if (b.dataset.clas) { clasificar(b); return true; }
        if (b.dataset.elige) { elegir(b); return true; }
        if (b.dataset.orden !== undefined) { ordenarTocar(b); return true; }
        return false;
    }
    const ACCIONES_COMUNES = {
        'viaje-todo': viajeTodo, 'viaje-paso': viajePaso, 'viaje-reiniciar': viajeReiniciar, terminal,
        'ordenar-reiniciar': b => { const c = b.closest('[data-ordenar]'); ordenarIniciar(c); retro(c.dataset.ordenar, true, 'Empieza otra vez.'); }
    };

    /* =====================================================
       LO PROPIO DE ESTE OVA
       ===================================================== */
    // Preguntas de comprobación de los descubrimientos: la primera opción es la correcta (se mezclan al mostrarlas)
    const PREGUNTAS = {
        modelos: { pregunta: 'En las tablas, ¿cómo se sabe que el pedido 10 es de Ana?', opciones: ['Por la columna <code>usuario_id</code>, que apunta al id de Ana', 'Porque el pedido está dentro del documento de Ana', 'Porque los dos registros tienen el mismo total'], bien: 'En el modelo relacional los datos se unen por identificadores. Guardar el pedido dentro del documento es la forma NoSQL.', mal: 'Mira la tabla <code>pedidos</code>: ¿qué columna coincide con el id de Ana?' },
        terminal: { pregunta: '¿Qué hizo la condición <code>WHERE nombre LIKE \'S%\'</code>?', opciones: ['Dejó solo los nombres que empiezan por S', 'Dejó solo los nombres que terminan en S', 'Cambió a Sara por la letra S'], bien: 'El <code>%</code> representa cualquier texto después de la S. SELECT solo consulta, no cambia datos.', mal: 'Mira el resultado: apareció Sara, pero no Luis, que termina en s.' },
        puertos: { pregunta: '¿Cuál de estas reglas es normal en un sitio web público?', opciones: ['Puerto 443 abierto para todo internet', 'Puerto 22 abierto para todo internet', 'Puerto 5432 abierto para todo internet'], bien: 'Por el 443 llegan los visitantes con HTTPS. El 22 se limita a tu IP y el 5432, al backend.', mal: 'Dos de esos puertos dan acceso a la administración o a los datos. ¿Cuál es el de la web?' },
        vpc: { pregunta: '¿Qué pieza recibe directamente el tráfico de internet en este diagrama?', opciones: ['El balanceador, en la subred pública', 'El backend, en la subred privada', 'La base de datos, en la subred privada'], bien: 'Solo el balanceador queda expuesto; el backend y la base de datos quedan protegidos en la subred privada.', mal: 'Busca la única pieza que está en la subred pública.' },
        filtracion: { pregunta: '¿Qué error permitió la filtración?', opciones: ['Dejar la base de datos abierta a internet y sin contraseña', 'Guardar los datos en la nube y no en un disco propio', 'Usar una base de datos relacional'], bien: 'El problema fue la configuración, no la nube ni el tipo de base de datos.', mal: 'Vuelve al paso 2: ¿cómo estaba la base que encontraron los bots?' }
    };
    const TERMINALES = {
        terminal: {
            prompt: 'neondb=> ',
            sesion: [
                ['CREATE TABLE usuarios (id SERIAL PRIMARY KEY, nombre TEXT, email TEXT, fecha_registro DATE DEFAULT CURRENT_DATE);', 'CREATE TABLE'],
                ["INSERT INTO usuarios (nombre, email) VALUES ('Ana', 'ana@ejemplo.com'), ('Luis', 'luis@ejemplo.com'), ('Sara', 'sara@ejemplo.com');", 'INSERT 0 3'],
                ['SELECT * FROM usuarios;', ' id | nombre |      email       | fecha_registro\n----+--------+------------------+---------------\n  1 | Ana    | ana@ejemplo.com  | 2026-03-02\n  2 | Luis   | luis@ejemplo.com | 2026-03-02\n  3 | Sara   | sara@ejemplo.com | 2026-03-02\n(3 rows)'],
                ["SELECT nombre FROM usuarios WHERE nombre LIKE 'S%';", ' nombre\n--------\n Sara\n(1 row)']
            ],
            fin: '-- Salida de ejemplo: en Neon verás tus propios datos.'
        }
    };
    const FICHAS = {
        modelos: {
            sql: { icono: 'layout-grid', capa: 'PostgreSQL · MySQL', nombre: 'Tablas relacionadas', texto: 'Cada pedido apunta a su usuario con <code>usuario_id</code> y se unen con un JOIN. Exige un esquema definido por adelantado y protege la integridad: ideal para datos con relaciones claras y transacciones críticas.' },
            nosql: { icono: 'folder', capa: 'DynamoDB · Firestore', nombre: 'Documentos', texto: 'Ana guarda sus pedidos dentro de su documento, y Luis tiene un campo que Ana no tiene. Flexible y fácil de repartir entre muchos servidores: ideal para estructura variable o escala masiva.' }
        }
    };
    const ORDENAR = {};
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Mismos datos, dos formas
    ELEGIR_EXTRA.modelos = k => $$('[data-datos]').forEach(d => {
        d.hidden = d.dataset.datos !== k;
        if (!d.hidden) gsap.fromTo(d, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35 });
    });
    // VPC: se ilumina la pieza por donde va la petición
    VIAJE_EXTRA.vpc = k => $$('[data-nodo]').forEach(n => n.classList.toggle('activo', +n.dataset.nodo === k));
    function atacar(b) {
        const bd = $('[data-nodo="3"]');
        bd.classList.add('bloqueado'); sacudir(bd);
        setTimeout(() => bd.classList.remove('bloqueado'), 1200);
        retro('atacar', true, `${I('shield-check')} <b>Bloqueado.</b> La base de datos está en la subred privada y su grupo de seguridad solo acepta al backend.`);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuándo conviene una base de datos RELACIONAL (SQL)?', opciones: ['Cuando los datos tienen relaciones claras y necesitas consultas con JOINs e integridad', 'Cuando los datos no tienen ninguna estructura', 'Siempre, para cualquier caso', 'Solo para almacenar imágenes'], correcta: 0, bien: 'Exacto: relaciones claras, JOINs e integridad.', mal: 'Vuelve a «Relacional vs NoSQL» y mira los datos como tablas.', objetivo: 'o1' },
        { pregunta: 'Si cada registro tiene campos distintos y necesitas escalar a millones de usuarios con lecturas simples, ¿qué conviene?', opciones: ['Una base NoSQL', 'Una base relacional con esquema fijo', 'Un archivo de texto en el servidor', 'La memoria del navegador'], correcta: 0, bien: 'Correcto: NoSQL gana en flexibilidad y escala.', mal: 'Repasa la lámina «¿Integridad o flexibilidad?».', objetivo: 'o1' },
        { pregunta: '¿Qué ventaja principal ofrece una base de datos GESTIONADA (como Amazon RDS o Neon) frente a instalar PostgreSQL en tu propia VM?', opciones: ['El proveedor se encarga de backups, parches, disponibilidad y escalado', 'Es siempre gratis', 'No necesita contraseña', 'Funciona sin internet'], correcta: 0, bien: 'Así es: tú te concentras en los datos, no en mantener el motor.', mal: 'Recuerda la lista junto a la terminal de Neon.', objetivo: 'o3' },
        { pregunta: '¿Dónde guardas la cadena de conexión de tu base de datos gestionada?', opciones: ['En una variable de entorno del servidor', 'Escrita en el código del backend', 'En el JavaScript del frontend', 'En el README del repositorio'], correcta: 0, bien: 'Correcto: así nunca queda expuesta en el repositorio.', mal: 'Piensa en un lugar que no termine subido a GitHub.', objetivo: 'o3' },
        { pregunta: 'En el SQL Editor quieres ver solo los usuarios cuyo nombre empieza por «S». ¿Qué consulta usas?', opciones: ['SELECT nombre FROM usuarios WHERE nombre LIKE \'S%\';', 'SELECT * FROM usuarios;', 'DELETE FROM usuarios WHERE nombre = \'S\';', 'CREATE TABLE usuarios;'], correcta: 0, bien: 'Exacto: LIKE con el comodín % filtra por el inicio del texto.', mal: 'Mira la última consulta que corrió en la terminal de Neon.', objetivo: 'o3' },
        { pregunta: '¿Para qué sirve una VPC (Virtual Private Cloud)?', opciones: ['Para crear una red privada donde tus recursos se comunican de forma aislada y segura', 'Para acelerar el internet de tu casa', 'Para almacenar imágenes', 'Para escribir código'], correcta: 0, bien: 'Bien: es tu red privada dentro de la nube.', mal: 'Vuelve al diagrama de la VPC y sus subredes.', objetivo: 'o2' },
        { pregunta: '¿En qué subred deberías colocar la base de datos de una aplicación?', opciones: ['En una subred privada, sin acceso directo desde internet', 'En una subred pública, accesible desde internet', 'Fuera de la VPC', 'En el navegador del usuario'], correcta: 0, bien: 'Correcto: solo el backend debe poder hablarle.', mal: 'Prueba de nuevo el botón «Entrar a la BD desde internet».', objetivo: 'o2' },
        { pregunta: 'El grupo de seguridad de un PostgreSQL en producción debería permitir el puerto 5432…', opciones: ['solo desde las IPs del backend que lo necesita', 'desde cualquier IP de internet', 'desde ninguna parte', 'solo los fines de semana'], correcta: 0, bien: 'Exacto: permitir solo lo estrictamente necesario.', mal: 'Voltea la tarjeta del puerto 5432.', objetivo: 'o2' },
        { pregunta: '¿Por qué se filtran millones de registros personales en incidentes reales de bases de datos?', opciones: ['Porque a menudo se dejan accesibles públicamente sin contraseña ni restricción de red', 'Porque la nube es insegura por naturaleza', 'Porque usan PostgreSQL', 'Porque tienen demasiados JOINs'], correcta: 0, bien: 'Así es: un error de configuración basta para que los bots la encuentren.', mal: 'Recorre otra vez cómo ocurre una filtración.', objetivo: 'o2' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, { atacar }),
        alClic: b => { if (clicComun(b)) return;  },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Ya eliges, creas y proteges bases de datos en la nube!' }
        }
    });
})();
