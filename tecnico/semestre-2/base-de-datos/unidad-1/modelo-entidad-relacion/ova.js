/* =========================================================
   OVA Modelo entidad-relación · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-modelo-entidad-relacion-v1',
        xpMax: 150,
        descubrimientos: ['entidades', 'atributos', 'relaciones', 'cardinalidades', 'diagrama'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, I, mezclar, descubrir, completarMision, registrar } = ova;

    /** Mensaje de una misión. Se detiene la animación anterior para que el texto
        nunca quede transparente cuando se responde muy rápido. */
    const retro = (id, ok, html) => {
        const r = $(`[data-retro="${id}"]`);
        gsap.killTweensOf(r);
        gsap.set(r, { clearProps: 'transform,opacity' });
        ova.retro(id, ok, html);
    };

    /* Cada componente agrega aquí lo que hace al iniciar y al pulsar un botón */
    const alInicio = [], alPulsar = [];

    /* =====================================================
       COMPONENTES
       ===================================================== */
    /* Pregunta de comprobación: aparece al terminar de explorar la lámina
       y el descubrimiento (con sus XP) llega al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        c.hidden = false;
        gsap.from(c, { y: 12, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]');
        if (!c) return false;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === c.dataset.correcta;
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-retro', c).innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? c.dataset.bien : c.dataset.mal}`;
        if (ok) { c.classList.add('resuelto'); descubrir(c.dataset.comprueba, b); }
        return true;
    }

    /** Explorar: botones [data-ver] que cambian un panel. Al ver todas las opciones aparece la pregunta de comprobación. */
    function explorar(id, opciones, descubre) {
        const caja = $(`[data-explorar="${id}"]`), panel = $('[data-panel]', caja), botones = $$('[data-ver]', caja);
        const vistas = new Set();
        const pintar = b => {
            vistas.add(b.dataset.ver);
            botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            panel.innerHTML = opciones[b.dataset.ver];
        };
        alPulsar.push(b => {
            if (!botones.includes(b)) return false;
            pintar(b);
            gsap.fromTo(panel, { opacity: .2, y: 8 }, { opacity: 1, y: 0, duration: .35, clearProps: 'transform,opacity' });
            if (descubre && vistas.size === botones.length) preguntar(descubre);
            return true;
        });
        alInicio.push(() => pintar(botones[0]));
    }

    /** Pasos: avanza una explicación con «Paso». Cada paso tiene una nota y, si hace falta, una acción.
        El descubrimiento llega en el último. */
    function pasos(id, lista, { inicio, limpiar, descubre }) {
        const caja = $(`[data-pasos="${id}"]`), nota = $('[data-pasos-nota]', caja), cuenta = $('[data-pasos-cuenta]', caja);
        const bPaso = $('[data-paso]', caja), bReinicio = $('[data-reinicio]', caja);
        let k = 0;
        const contar = () => { cuenta.textContent = `Paso ${k} de ${lista.length}`; bPaso.disabled = k === lista.length; };
        const reiniciar = () => { k = 0; nota.innerHTML = inicio; limpiar(caja); contar(); };
        alPulsar.push(b => {
            if (b === bReinicio) { reiniciar(); return true; }
            if (b !== bPaso) return false;
            const p = lista[k++];
            nota.innerHTML = p.nota;
            if (p.hacer) p.hacer(caja);
            gsap.fromTo(nota, { opacity: .2 }, { opacity: 1, duration: .35 });
            contar();
            if (k === lista.length && descubre) descubrir(descubre, b);
            return true;
        });
        alInicio.push(reiniciar);
    }

    /** Misión de clasificar: una tarjeta a la vez y un botón por categoría. */
    function clasificar(id, { zonas, tarjetas, xp, insignia, pista, fin }) {
        const caja = $(`[data-clasificar="${id}"]`), claves = Object.keys(zonas);
        let orden = [], k = 0;
        const pintar = () => {
            const listo = k === orden.length;
            caja.innerHTML = `<div class="clas-tarjeta" aria-live="polite">${listo ? `${I('circle-check')} Todo clasificado` : `<span>${orden[k].t}</span>`}</div>
                <p class="clas-cuenta">${Math.min(k + 1, orden.length)} de ${orden.length}</p>
                <div class="clas-zonas">${claves.map(z => `<button type="button" data-zona="${z}" ${listo ? 'disabled' : ''}>${I(zonas[z].icono)}<b>${zonas[z].nombre}</b>${zonas[z].nota ? `<small>${zonas[z].nota}</small>` : ''}<span class="clas-puntos">${orden.slice(0, k).filter(t => t.z === z).map(() => '<i></i>').join('')}</span></button>`).join('')}</div>
                ${listo ? `<button type="button" class="btn btn-suave" data-otra>${I('rotate-ccw')} Repetir</button>` : ''}`;
        };
        const empezar = () => { orden = mezclar(tarjetas); k = 0; pintar(); };
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            if (b.dataset.otra !== undefined) { empezar(); retro(id, true, ''); return true; }
            const t = orden[k];
            if (b.dataset.zona === t.z) {
                k++;
                if (k < orden.length) retro(id, true, `${I('circle-check')} ${t.si}`);
                else retro(id, true, `${I('circle-check')} ${t.si} ${completarMision(id, insignia, xp, caja) ? fin : '¡Todo correcto! Ya habías completado esta misión.'}`);
                pintar();
                gsap.fromTo($('.clas-tarjeta', caja), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
            } else {
                retro(id, false, `${I('circle-help')} ${t.no || pista}`);
                gsap.fromTo($('.clas-tarjeta', caja), { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            }
            return true;
        });
        alInicio.push(empezar);
    }

    /** Misiones por casos: el motor las resuelve; aquí se explica cada respuesta.
        Se registra después del escuchador del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]'), caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${caso.dataset.pista}`;
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */

    /* Entidades: tocar los tres sustantivos que guardan varios datos */
    const ES_ENTIDAD = {
        estudiante: 'De un estudiante guardas nombre, correo, edad… ¡Es una entidad!',
        materia: 'De una materia guardas nombre, horario, salón… ¡Es una entidad!',
        profesor: 'De un profesor guardas nombre, título, teléfono… ¡Es una entidad!'
    };
    const entidades = new Set();
    alPulsar.push(b => {
        const p = b.dataset.palabra; if (!p) return false;
        const si = ES_ENTIDAD[p], nota = $('[data-ent-nota]');
        b.classList.add(si ? 'si' : 'no');
        nota.classList.toggle('mal', !si);
        nota.innerHTML = si ? `${I('circle-check')} ${si}` : `${I('circle-help')} «${p}» es un solo dato <b>del estudiante</b>: es una característica, no una entidad.`;
        if (si) {
            entidades.add(p);
            $(`.der-entidades [data-g="${p}"]`).classList.add('visto');
            if (entidades.size === 3) { nota.innerHTML += ' <b>Encontraste las tres.</b>'; descubrir('entidades', b); }
        }
        return true;
    });

    /* Atributos: armar Usuario y después elegir su llave primaria */
    const ATRIBUTOS = ['nombre', 'comprar', 'correo', 'id_usuario', 'contraseña', 'Pedido', 'fecha_registro'];
    const NO_ATRIBUTO = { comprar: 'es una acción: será una relación', Pedido: 'guarda sus propios datos: es otra entidad' };
    const puestos = new Set();
    let eligiendoLlave = false;
    const pintarAtributos = lista => { $('[data-atributos]').innerHTML = lista.map(a => `<button type="button" data-atributo="${a}">${a}</button>`).join(''); };
    const notaAtributos = (html, mal = false) => { const n = $('[data-atr-nota]'); n.innerHTML = html; n.classList.toggle('mal', mal); };
    alInicio.push(() => { pintarAtributos(ATRIBUTOS); notaAtributos('¿Qué datos guardarías de un usuario? Hay cinco.'); });
    alPulsar.push(b => {
        const a = b.dataset.atributo; if (!a) return false;
        $$('[data-atributos] .mal').forEach(x => x.classList.remove('mal'));
        if (eligiendoLlave) {
            const si = a === 'id_usuario';
            b.classList.add(si ? 'ok' : 'mal');
            if (si) {
                $('.der-atributos .der-atr[data-g="id_usuario"]').classList.add('clave');
                notaAtributos(`${I('lock')} Ese es. El ${'<b>id</b>'} nunca se repite ni cambia: es la <b>llave primaria</b>, y por eso va subrayada.`);
                descubrir('atributos', b);
            } else notaAtributos(`${I('circle-help')} «${a}» podría repetirse o cambiar con el tiempo. Busca uno que sea siempre único.`, true);
            return true;
        }
        if (NO_ATRIBUTO[a]) { b.classList.add('mal'); notaAtributos(`${I('circle-help')} «${a}» ${NO_ATRIBUTO[a]}.`, true); return true; }
        puestos.add(a); b.classList.add('ok'); b.disabled = true;
        $$(`.der-atributos [data-g="${a}"], .der-atributos [data-g="l-${a}"]`).forEach(x => x.classList.add('visto'));
        if (puestos.size < 5) notaAtributos(`${I('circle-check')} «${a}» describe al usuario. Van ${puestos.size} de 5.`);
        else {
            eligiendoLlave = true;
            pintarAtributos([...puestos]);
            notaAtributos('Ahora decide: ¿cuál de los cinco identifica a cada usuario <b>sin repetirse nunca</b>?');
        }
        return true;
    });

    /* Relaciones: un verbo para cada pareja de entidades */
    const PAREJAS_REL = [ ['Usuario', 'realiza', 'Pedido'], ['Pedido', 'contiene', 'Producto'], ['Jugador', 'compra', 'Skin']];
    let rel = 0;
    const pintarRelacion = () => {
        const [a, , b] = PAREJAS_REL[rel];
        $('.der-relacion [data-g="a"] text').textContent = a;
        $('.der-relacion [data-g="b"] text').textContent = b;
        $('.der-relacion [data-g="v"] text').textContent = '?';
        $('[data-verbos]').innerHTML = ['contiene', 'realiza', 'nombre', 'compra'].map(v => `<button type="button" data-verbo="${v}">${v}</button>`).join('');
    };
    alInicio.push(() => { pintarRelacion(); $('[data-rel-nota]').textContent = 'Lee la frase completa en voz alta: ¿suena bien?'; });
    alPulsar.push(b => {
        const v = b.dataset.verbo, nota = $('[data-rel-nota]');
        if (b.dataset.sigRel !== undefined) { rel++; pintarRelacion(); nota.textContent = 'Ahora esta pareja.'; return true; }
        if (!v) return false;
        const [a, bien, c] = PAREJAS_REL[rel], si = v === bien;
        nota.classList.toggle('mal', !si);
        if (!si) {
            b.classList.add('mal');
            nota.innerHTML = v === 'nombre' ? `${I('circle-help')} «nombre» es un dato, no una acción.` : `${I('circle-help')} «${a} ${v} ${c}» no cuenta lo que pasa. Prueba otro verbo.`;
            return true;
        }
        $('.der-relacion [data-g="v"] text').textContent = v;
        nota.innerHTML = `${I('circle-check')} <b>${a} ${v} ${c}.</b> El verbo va dentro del rombo.`;
        const ultima = rel === PAREJAS_REL.length - 1;
        $('[data-verbos]').innerHTML = ultima ? '' : `<button type="button" data-sig-rel>Siguiente pareja ${I('arrow-right')}</button>`;
        if (ultima) { nota.innerHTML += ' ¡Las tres listas!'; descubrir('relaciones', b.isConnected ? b : nota); }
        return true;
    });

    /* Cardinalidades: puntos unidos por líneas */
    const puntos = (izq, der, pares) => {
        const y = (n, t) => 115 + (n - (t - 1) / 2) * 62;
        return `<svg class="der der-puntos" viewBox="0 0 440 230" aria-hidden="true">
            ${pares.map(([a, b]) => `<g class="der-lin"><line x1="110" y1="${y(a, izq.length)}" x2="330" y2="${y(b, der.length)}"/></g>`).join('')}
            ${izq.map((t, n) => `<g class="der-ent"><rect x="10" y="${y(n, izq.length) - 22}" width="130" height="44" rx="10"/><text x="75" y="${y(n, izq.length) + 6}">${t}</text></g>`).join('')}
            ${der.map((t, n) => `<g class="der-atr"><rect x="300" y="${y(n, der.length) - 22}" width="130" height="44" rx="10"/><text x="365" y="${y(n, der.length) + 6}">${t}</text></g>`).join('')}
        </svg>`;
    };
    explorar('cardinalidad', {
        uno: `<div class="dos">${puntos(['Ana', 'Luis', 'Sofía'], ['CC 101', 'CC 102', 'CC 103'], [ [0, 0], [1, 1], [2, 2]])}
            <div><h3>Persona — Documento</h3><p>Como tu documento de identidad: tú tienes <b>uno solo</b>, y ese número es <b>solo tuyo</b>.</p><p>De cada lado sale una única línea.</p></div></div>`,
        varios: `<div class="dos">${puntos(['Álbum'], ['Canción 1', 'Canción 2', 'Canción 3'], [ [0, 0], [0, 1], [0, 2]])}
            <div><h3>Álbum — Canción</h3><p>Un álbum tiene <b>muchas</b> canciones, pero cada una de esas grabaciones pertenece a <b>un solo</b> álbum.</p><p>De un lado salen muchas líneas; del otro, una.</p></div></div>`,
        muchos: `<div class="dos">${puntos(['Ana', 'Luis', 'Sofía'], ['Serie A', 'Serie B', 'Serie C'], [ [0, 0], [0, 1], [1, 1], [1, 2], [2, 0], [2, 2]])}
            <div><h3>Usuario — Serie</h3><p>Como en Netflix: un usuario ve <b>muchas</b> series, y una serie la ven <b>muchos</b> usuarios.</p><p>De los dos lados salen muchas líneas.</p></div></div>`
    }, 'cardinalidades');

    /* El diagrama de la veterinaria, paso a paso */
    const mostrar = (...ids) => caja => ids.forEach(id => {
        $$(`.der-pasos [data-g="${id}"]`, caja).forEach(x => x.classList.add('visto'));
    });
    pasos('der', [
        { nota: '<b>1. Lee el caso.</b> ¿De qué trata? De mascotas y de las personas que las llevan. ¿Qué hay que guardar? Los datos de los dos.' },
        { nota: '<b>2. Identifica las entidades.</b> Los sustantivos con datos propios: Dueño y Mascota. Van en rectángulos.', hacer: mostrar('e1', 'e2') },
        { nota: '<b>3. Define los atributos.</b> ¿Qué necesitas saber de cada uno? Van en óvalos, y la llave primaria va subrayada.', hacer: mostrar('a1', 'a2', 'a3', 'a4') },
        { nota: '<b>4. Identifica la relación.</b> El verbo que los une: un dueño <b>tiene</b> mascotas. Va en el rombo.', hacer: mostrar('r', 'v') },
        { nota: '<b>5. Define la cardinalidad.</b> Un dueño puede tener muchas mascotas, y cada mascota tiene un dueño registrado: <b>1:N</b>. ¡Diagrama listo!', hacer: mostrar('c') }
    ], {
        inicio: 'Pulsa <b>Paso</b> para empezar.',
        limpiar: caja => $$('.der-pasos .visto', caja).forEach(x => x.classList.remove('visto')),
        descubre: 'diagrama'
    });

    /* =====================================================
       MISIONES (la misión 2 va por casos, en el HTML)
       ===================================================== */
    clasificar('m1', {
        zonas: {
            entidad: { nombre: 'Es una entidad', icono: 'shapes' },
            estudiante: { nombre: 'Atributo de Estudiante', icono: 'user' },
            curso: { nombre: 'Atributo de Curso', icono: 'book-open' },
            matricula: { nombre: 'Atributo de Matrícula', icono: 'clipboard-list' }
        },
        tarjetas: [
            { t: 'Estudiante', z: 'entidad', si: 'De cada estudiante se guardan varios datos.' },
            { t: 'Curso', z: 'entidad', si: 'De cada curso se guardan varios datos.' },
            { t: 'Matrícula', z: 'entidad', si: 'La matrícula tiene datos propios, como la fecha y el estado.' },
            { t: 'fecha de nacimiento', z: 'estudiante', si: 'Solo una persona tiene fecha de nacimiento.' },
            { t: 'número de documento', z: 'estudiante', si: 'Identifica al estudiante.' },
            { t: 'correo personal', z: 'estudiante', si: 'Sirve para contactar al estudiante.' },
            { t: 'nombre de la asignatura', z: 'curso', si: 'Describe al curso.' },
            { t: 'cupo máximo', z: 'curso', si: 'Dice cuántas personas caben en el curso.' },
            { t: 'intensidad horaria', z: 'curso', si: 'Son las horas que dura el curso.' },
            { t: 'fecha de inscripción', z: 'matricula', si: 'Es el día en que se hizo la matrícula.' },
            { t: 'estado (activa o cancelada)', z: 'matricula', si: 'Lo que se activa o se cancela es la matrícula.' },
            { t: 'periodo académico (2026-2)', z: 'matricula', si: 'Cada matrícula vale para un periodo.' }
        ],
        xp: 30, insignia: 'detective',
        pista: 'Pregúntate: ¿guarda varios datos propios? Si es un solo dato, ¿a quién describe?',
        fin: '¡Caso resuelto! Tres entidades, cada una con tres atributos.'
    });

    /* Misión 3: completar el diagrama de la tienda */
    const RESPUESTAS = {
        verbo1: ['realiza', 'el verbo entre Usuario y Pedido'], card1: ['1:N', 'un usuario hace muchos pedidos, pero cada pedido es de un solo usuario'],
        figura: ['rectangulo', 'Pedido es una entidad'], verbo2: ['contiene', 'el verbo entre Pedido y Producto'],
        card2: ['N:M', 'un pedido lleva muchos productos, y un producto está en muchos pedidos'], llave: ['id_producto', 'la llave nunca se repite']
    };
    const NUMERO = { verbo1: '1', card1: '2', verbo2: '4', card2: '5', llave: '6' };
    document.addEventListener('change', e => {
        const h = e.target.dataset.hueco; if (!h) return;
        e.target.classList.remove('ok', 'mal');
        if (h === 'figura') {
            $('.der-tienda').dataset.figura = e.target.value;
            $('.der-tienda [data-g="figuraN"]').classList.toggle('listo', !!e.target.value);
        } else {
            const caja = $(`.der-tienda [data-g="${h}"]`);
            $('text', caja).textContent = e.target.value || NUMERO[h];
            caja.classList.toggle('lleno', !!e.target.value);
        }
    });
    alPulsar.push(b => {
        if (b.dataset.comprobar === undefined) return false;
        const campos = $$('[data-hueco]');
        if (campos.some(c => !c.value)) { retro('m3', false, 'Completa los seis espacios antes de comprobar.'); return true; }
        const malos = campos.filter(c => {
            const si = c.value === RESPUESTAS[c.dataset.hueco][0];
            c.classList.toggle('ok', si); c.classList.toggle('mal', !si);
            return !si;
        });
        if (malos.length) retro('m3', false, `${I('circle-help')} Revisa ${malos.length === 1 ? 'el espacio marcado' : `los ${malos.length} espacios marcados`}. Pista: ${RESPUESTAS[malos[0].dataset.hueco][1]}.`);
        else retro('m3', true, completarMision('m3', 'disenador', 40, b) ? '¡Diagrama completo! Así se planea una tienda antes de crear sus tablas.' : '¡Todo correcto! Ya habías completado esta misión.');
        return true;
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué describe mejor el modelado conceptual?',
            opciones: ['El proceso de programar una base de datos en SQL', 'La representación gráfica y lógica de la información sin pensar en código', 'La creación de tablas directamente en un SGBD', 'El almacenamiento físico de datos en un servidor'], correcta: 1,
            bien: 'Correcto: es el plano. El código y el gestor vienen después.',
            mal: 'Recuerda el plano de la casa: se dibuja antes de construir.', objetivo: 'o4' },
        { pregunta: '¿Cuál de las siguientes opciones corresponde a una entidad?',
            opciones: ['Nombre', 'Correo', 'Estudiante', 'id_usuario'], correcta: 2,
            bien: 'Correcto: de un estudiante guardas varios datos, así que es una entidad.',
            mal: 'Pregúntate de cuál guardarías varios datos; los otros son un solo dato.', objetivo: 'o1' },
        { pregunta: '¿Cómo se representan los atributos en un diagrama entidad–relación (DER)?',
            opciones: ['Con rectángulos', 'Con rombos', 'Con óvalos', 'Con líneas'], correcta: 2,
            bien: 'Correcto: cada óvalo es un dato de la entidad.',
            mal: 'El rectángulo es para entidades y el rombo para relaciones.', objetivo: 'o3' },
        { pregunta: 'En un DER, ¿qué representa una relación?',
            opciones: ['Una característica de una entidad', 'Un identificador único', 'La acción o vínculo que une dos entidades', 'La cantidad de datos almacenados'], correcta: 2,
            bien: 'Correcto: es el verbo que conecta, como «realiza» o «contiene».',
            mal: 'Piensa en el verbo que va dentro del rombo.', objetivo: 'o1' },
        { pregunta: '¿Qué cardinalidad hay cuando cada elemento de una entidad se relaciona con muchos de la otra, y también al revés?',
            opciones: ['Uno a uno (1:1)', 'Uno a muchos (1:N)', 'Muchos a uno (N:1)', 'Muchos a muchos (N:M)'], correcta: 3,
            bien: 'Correcto: hay «muchos» en los dos lados, como usuarios y series.',
            mal: 'Fíjate en que hay «muchos» en los dos sentidos.', objetivo: 'o2' },
        { pregunta: 'En una veterinaria, toda mascota registrada debe tener un dueño. ¿Cómo participa Mascota en la relación con Dueño?',
          opciones: ['De forma opcional: puede registrarse sin dueño', 'De forma obligatoria: no se registra sin un dueño', 'No participa: solo el dueño importa', 'Como atributo: Mascota es un dato del dueño'], correcta: 1,
          bien: 'Correcto: la palabra «debe» indica una restricción de participación obligatoria.',
          mal: 'Fíjate en la palabra «debe»: ¿puede existir una mascota registrada sin dueño?', objetivo: 'o2' },
        { pregunta: 'En un diagrama, el óvalo «cédula» está subrayado. ¿Qué significa?',
            opciones: ['Que el dato es opcional', 'Que es la llave primaria de la entidad', 'Que es una relación', 'Que el dato se repite mucho'], correcta: 1,
            bien: 'Correcto: el subrayado marca el dato que identifica a cada registro sin repetirse.',
            mal: 'El subrayado señala un atributo especial: el que nunca se repite.', objetivo: 'o3' },
        { pregunta: 'Lee el caso: «En una biblioteca, un lector puede pedir prestados muchos libros a lo largo del año». ¿Qué modelo lo representa?',
            opciones: ['Lector y Libro son entidades unidas por «pide prestado»', 'Lector es un atributo de Libro', '«Pide prestado» es una entidad y Lector, su relación', 'Libro y Lector son cardinalidades'], correcta: 0,
            bien: 'Correcto: dos sustantivos con datos propios y un verbo que los une.',
            mal: 'Busca los sustantivos con datos propios y el verbo que los conecta.', objetivo: 'o4' },
        { pregunta: 'Vas a diseñar la base de datos de una barbería que solo agenda citas. ¿Qué dato es menos importante guardar?',
            opciones: ['El teléfono del cliente', 'La fecha y la hora de la cita', 'El color favorito del cliente', 'El barbero que atiende'], correcta: 2,
            bien: 'Correcto: quien diseña elige solo los datos que el sistema necesita.',
            mal: 'Pregúntate cuál no hace falta para agendar una cita.', objetivo: 'o5' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { if (!responder(b)) alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya piensas como quien diseña una base de datos.' } }
    });
    document.addEventListener('click', explicarCaso);
})();
