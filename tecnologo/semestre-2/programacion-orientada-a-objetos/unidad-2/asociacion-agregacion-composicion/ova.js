/* =========================================================
   OVA Asociación, agregación y composición
   Familia Laboratorio de código (POO, unidad 2). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, las
   misiones por casos (1 y 2) y la evaluación. Aquí va solo lo
   propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-asociacion-agregacion-composicion-v1',
        xpMax: 150,                                  // misiones 30+30+20 y 7 descubrimientos de 10
        descubrimientos: ['tipos', 'comparacion', 'multiplicidad', 'java', 'errores', 'arbol', 'simulacion'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, descubrir, completarMision, retro, registrar } = ova;

    /* Botones «lente» → ficha con código */
    function grupoTocable(prefijo, datos, descId) {
        const vistos = new Set();
        $(`[data-${prefijo}]`).closest('.lente-grid').insertAdjacentHTML('afterend', `<div class="comprueba" data-comprueba="${descId}" aria-live="polite"></div>`);
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('visto');
            vistos.add(b.dataset[prefijo]);
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size} de ${datos.length} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const cod = $('[data-' + prefijo + '-codigo]');
            if (cod && d.c) cod.textContent = d.c;
            if (vistos.size === datos.length) preguntar(descId);
        };
    }

    /* Comprobación breve: al explorar todo el grupo aparece una pregunta.
       El descubrimiento (y sus XP) llega al acertarla. */
    const COMPRUEBA = {
        tipos: { p: 'Un álbum digital agrupa fotos que siguen en tu galería si lo borras. ¿Qué símbolo dibujas?',
            ops: ['Línea ──', 'Rombo blanco ◇──', 'Rombo negro ◆──'], ok: 1,
            bien: 'Sí: hay todo-parte, pero las fotos sobreviven.',
            mal: 'El álbum sí agrupa partes. ¿Las fotos desaparecen con él?' },
        comparacion: { p: 'Una banda de porro de San Pelayo agrupa músicos que también pueden tocar en otra banda. ¿Qué relación es?',
            ops: ['Agregación', 'Composición', 'Asociación'], ok: 0,
            bien: 'Sí: la banda es el todo y cada músico conserva vida propia.',
            mal: 'La banda agrupa partes, y cada músico puede irse a otra. ¿Qué pregunta de la izquierda describe eso?' },
        multiplicidad: { p: 'Lees «Equipo 1 ── 5..* Jugador». ¿Qué regla expresa?',
            ops: ['Hoy hay cinco jugadores registrados', 'Cada jugador está en cinco equipos', 'Cada equipo necesita mínimo cinco jugadores'], ok: 2,
            bien: 'Sí: para un equipo, hay cinco o más jugadores al otro lado.',
            mal: 'Párate en un Equipo y mira el otro extremo: ¿cuántos puede haber allá, como mínimo?' },
        java: { p: '¿Qué detalle del código muestra que Pedido es dueño de sus líneas?',
            ops: ['Guarda las líneas en una lista', 'Crea cada <code>Linea</code> dentro de <code>agregar()</code>', 'Recibe las líneas ya creadas'], ok: 1,
            bien: 'Sí: las líneas nacen dentro del pedido.',
            mal: 'Equipo también usa una lista. ¿Quién hace el <code>new</code> de cada parte?' },
        errores: { p: 'La clase Buscador guarda en una lista los libros que encontró. ¿Es agregación?',
            ops: ['Sí: toda lista es agregación', 'No: toda lista es composición', 'Depende de la regla del dominio'], ok: 2,
            bien: 'Sí: la lista es solo la forma de guardar; la relación la decide el problema.',
            mal: 'Una lista por sí sola no demuestra ninguna relación.' }
    };
    function preguntar(id) {
        const q = COMPRUEBA[id], caja = $(`[data-comprueba="${id}"]`);
        if (caja.childElementCount) return;
        caja.previousElementSibling.classList.add('explorada');   // tarjetas más compactas: la pregunta cabe en la lámina
        caja.innerHTML = `<div class="m3-caso"><p><b>Comprueba:</b> ${q.p}</p>
            <div>${q.ops.map((o, i) => `<button type="button" data-comprobar="${id}" data-i="${i}">${o}</button>`).join('')}</div>
            <p class="retro" data-retro="c-${id}"></p></div>`;
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }
    function comprobar(b) {
        const id = b.dataset.comprobar, q = COMPRUEBA[id], caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = +b.dataset.i === q.ok;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        retro('c-' + id, ok, ok ? q.bien : q.mal);
        if (ok) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const TIPOS = [
        { t: 'Asociación ──', x: 'Los objetos se conocen o colaboran, cada uno con identidad y vida propias. Ejemplo: una persona usa una aplicación.',
          c: 'Usuario ── Reserva\n// línea simple' },
        { t: 'Agregación ◇──', x: 'Todo-parte débil: las partes son reutilizables y sobreviven por separado. Ejemplos: una playlist y sus canciones; una banda de porro de San Pelayo y sus músicos.',
          c: 'Playlist ◇── Cancion\n// rombo blanco en el todo' },
        { t: 'Composición ◆──', x: 'Todo-parte fuerte y exclusiva: la parte nace para ese todo y pierde sentido sin él. Ejemplo: encuesta y preguntas.',
          c: 'Encuesta ◆── Pregunta\n// rombo negro en el todo' }
    ];
    const verTipo = grupoTocable('tipo', TIPOS, 'tipos');

    const COMP = [
        { t: 'Asociación', x: 'No implica todo-parte; ambos tienen vida independiente. UML: línea.', c: '──' },
        { t: 'Agregación', x: 'Propiedad débil; la parte conserva vida independiente. UML: rombo blanco.', c: '◇──' },
        { t: 'Composición', x: 'Propiedad fuerte y exclusiva; la parte no tiene vida independiente en ese modelo. UML: rombo negro.', c: '◆──' }
    ];
    const verCmp = grupoTocable('cmp', COMP, 'comparacion');

    const NAV = [
        { t: 'Multiplicidad', x: '1 exactamente uno · 0..1 opcional · 0..* ninguno o muchos · 1..* uno o muchos.',
          c: '1   0..1   0..*   1..*' },
        { t: 'Cómo se lee', x: 'Se lee en cada extremo: «para un objeto de aquí, ¿cuántos puede haber allá?».',
          c: 'Pedido 1 ── 1..* LineaPedido' },
        { t: 'Navegabilidad →', x: 'Una flecha expresa acceso en una sola dirección: quién conoce a quién.',
          c: 'Curso ──▶ Docente' },
        { t: 'Dos sentidos ↔', x: 'Dos referencias permiten recorrer ambos sentidos, pero aumentan acoplamiento y sincronización.',
          c: 'A ⇄ B\n// más acoplamiento' }
    ];
    const verNav = grupoTocable('nav', NAV, 'multiplicidad');

    const JAVA = [
        { t: 'Asociación: Curso–Docente', x: 'El docente existe independientemente del curso.',
          c: 'class Curso {\n  private Docente docente;\n  void asignarDocente(Docente d) {\n    this.docente = d;\n  }\n}' },
        { t: 'Agregación: Equipo–Jugador', x: 'El equipo reúne jugadores que existen por separado.',
          c: 'class Equipo {\n  private final List<Jugador>\n      jugadores;\n  Equipo(List<Jugador> j) {\n    jugadores = new ArrayList<>(j);\n  }\n}' },
        { t: 'Composición: Pedido–Linea', x: 'El pedido crea sus líneas y no las expone fuera.',
          c: 'class Pedido {\n  private static class Linea {…}\n  private final List<Linea>\n      lineas = new ArrayList<>();\n  void agregar(String p, int n) {\n    lineas.add(new Linea(p, n));\n  }\n}' }
    ];
    const verJav = grupoTocable('jav', JAVA, 'java');

    const TRAMPAS = [
        { t: '✘ Lista = agregación', x: 'Que una clase guarde otra en una lista no demuestra agregación: manda la regla del dominio.' },
        { t: '✘ Composición = borrar memoria', x: 'No significa gestionar memoria manualmente; comunica pertenencia y ciclo de vida.' },
        { t: '✘ Rombos de decoración', x: 'Si «todo-parte» no tiene sentido en el dominio, una asociación suele bastar.' },
        { t: '✘ Multiplicidad = datos de hoy', x: 'Describe restricciones del negocio, no cuántos datos existen ahora mismo.' }
    ];
    const verTram = grupoTocable('tram', TRAMPAS, 'errores');

    /* ---------- Árbol de decisiones ---------- */
    const decisiones = {};
    let arbolVisto = false;
    function arbol(boton) {
        const d = boton.dataset.arbol;
        decisiones[d] = boton.dataset.valor;
        $$(`[data-arbol="${d}"]`).forEach(x => x.classList.toggle('elegida', x === boton));
        const out = $('[data-arbol-salida]');
        if (decisiones.todo === undefined || decisiones.vida === undefined) {
            out.textContent = 'Completa las dos decisiones.';
            return;
        }
        let txt;
        if (decisiones.todo === 'no') {
            txt = '→ Asociación: no hay relación todo-parte; los objetos solo se conocen o colaboran.';
        } else if (decisiones.vida === 'si') {
            txt = '→ Agregación: hay todo-parte, pero la parte conserva identidad y vida propias.';
        } else {
            txt = '→ Composición: la parte pertenece a un único todo y pierde sentido sin él.';
        }
        out.textContent = txt;
        if (!arbolVisto) { arbolVisto = true; descubrir('arbol', boton); }
    }

    /* ---------- Simulador de multiplicidad ---------- */
    let multOk = false;
    function multRun() {
        const input = $('[data-mult-valor]');
        const consola = $('[data-mult-consola]');
        const n = parseInt(input.value, 10);
        const linea = document.createElement('div');
        if (!Number.isFinite(n)) {
            linea.innerHTML = '&gt; escribe una cantidad para simular';
        } else if (n < 1) {
            linea.innerHTML = `&gt; new Pedido() con ${Math.max(n, 0)} líneas\n  ✘ IllegalStateException: <b>un pedido exige ≥ 1 línea</b>`;
        } else {
            linea.innerHTML = `&gt; new Pedido() con ${n} línea(s)\n  ✔ cumple <b>1..*</b> · pedido válido`;
            if (!multOk) { multOk = true; descubrir('simulacion', input); }
        }
        consola.appendChild(linea);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(linea, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    /* =====================================================
       MISIÓN 3 · Cazador de ejemplos
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const t = $('[data-ejemplos]').value, n = norm(t), largo = t.trim().length;
        const asoc = /asociaci/.test(n);
        const agreg = /agregaci/.test(n);
        const comp = /composici/.test(n);
        const ciclo = /desapare|elimina|borr|destru|sin el todo|pierde sentido|sobreviv|muere|independient|\bsiguen?\b|\bcontinuan?\b|\bconservan?\b|dejan? de (existir|tener sentido)|\bcierr[ae]|\bacaban?\b|\bterminan?\b|ya no (est|exist|tien)/.test(n);
        return [
            { req: 'asociacion', ok: asoc && largo >= 60, em: asoc ? 'sí' : '—', falta: 'un ejemplo de asociación' },
            { req: 'agregacion', ok: agreg && largo >= 60, em: agreg ? 'sí' : '—', falta: 'un ejemplo de agregación' },
            { req: 'composicion', ok: comp && largo >= 60, em: comp ? 'sí' : '—', falta: 'un ejemplo de composición' },
            { req: 'ciclo', ok: ciclo, em: ciclo ? 'sí' : '—', falta: 'explicar qué pasa al desaparecer el todo' }
        ];
    }
    function pintarControl() {
        medirM3().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const faltan = medirM3().filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'cazador', 20, boton);
            retro('m3', true, nueva ? '¡Misión completada! Tres ejemplos con su regla de ciclo de vida.' : '¡Muy bien! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-ejemplos')) pintarControl(); });

    /* =====================================================
       EVALUACIÓN: las 8 preguntas del original
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué símbolo UML identifica una agregación?',
          opciones: ['Línea punteada', 'Rombo blanco en el todo', 'Rombo negro en la parte', 'Triángulo vacío'],
          correcta: 1, bien: 'Correcto. El rombo blanco se ubica en el extremo del todo.', mal: 'El rombo blanco se ubica en el extremo del todo.', objetivo: 'o3' },
        { pregunta: '¿Qué multiplicidad significa «uno o muchos»?',
          opciones: ['0..1', '0..*', '1..*', '1'],
          correcta: 2, bien: 'Correcto. 1..* exige como mínimo una instancia.', mal: '1..* exige como mínimo una instancia.', objetivo: 'o3' },
        { pregunta: 'En una asociación bidireccional…',
          opciones: ['ningún objeto conoce al otro', 'solo el todo conoce la parte', 'ambas clases mantienen acceso entre sí', 'las vidas deben depender'],
          correcta: 2, bien: 'Correcto. La navegabilidad existe en ambos sentidos.', mal: 'La navegabilidad existe en ambos sentidos.', objetivo: 'o1' },
        { pregunta: 'Una playlist agrupa canciones que siguen existiendo al borrarla. ¿Qué relación comunica mejor el modelo?',
          opciones: ['Composición', 'Agregación', 'Herencia', 'Dependencia de ciclo de vida'],
          correcta: 1, bien: 'Correcto. Hay todo-parte débil y las canciones sobreviven.', mal: 'Hay todo-parte débil y las canciones sobreviven.', objetivo: 'o4' },
        { pregunta: 'Una pregunta creada exclusivamente dentro de una encuesta desaparece con ella. ¿Qué relación es?',
          opciones: ['Asociación', 'Agregación', 'Composición', 'Generalización'],
          correcta: 2, bien: 'Correcto. La parte tiene pertenencia exclusiva y ciclo dependiente.', mal: 'La parte tiene pertenencia exclusiva y ciclo dependiente.', objetivo: 'o2' },
        { pregunta: '¿Cuál afirmación evita un error frecuente de modelado?',
          opciones: ['Toda lista en código es agregación', 'Todo rombo mejora el diagrama', 'La relación depende de reglas del dominio', 'La multiplicidad cuenta los datos actuales'],
          correcta: 2, bien: 'Correcto. La semántica del problema decide la relación, no el contenedor del código.', mal: 'La semántica del problema decide la relación, no el contenedor del código.', objetivo: 'o2' },
        { pregunta: 'Un Pedido debe tener al menos una LíneaPedido, y cada línea pertenece a un solo pedido. ¿Qué extremo corresponde a LíneaPedido?',
          opciones: ['0..1', '1', '0..*', '1..*'],
          correcta: 3, bien: 'Correcto. Por cada pedido se exige una o más líneas.', mal: 'Por cada pedido se exige una o más líneas.', objetivo: 'o3' },
        { pregunta: 'Si una parte puede transferirse entre objetos «todo» sin perder identidad, ¿qué decisión es más defendible?',
          opciones: ['Composición, porque existe un contenedor', 'Agregación, si realmente hay semántica todo-parte', 'Herencia, porque la parte cambia de dueño', 'Composición bidireccional'],
          correcta: 1, bien: 'Correcto. La independencia y posible reutilización apuntan a agregación.', mal: 'La independencia y posible reutilización apuntan a agregación.', objetivo: 'o4' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        if (b.dataset.tipo !== undefined) return verTipo(b);
        if (b.dataset.cmp !== undefined) return verCmp(b);
        if (b.dataset.nav !== undefined) return verNav(b);
        if (b.dataset.jav !== undefined) return verJav(b);
        if (b.dataset.tram !== undefined) return verTram(b);
        if (b.dataset.arbol !== undefined) return arbol(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'mult-run': multRun,
            'revisar-m3': revisarM3
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Asociación, agregación y composición dominadas.' }
        }
    });
})();
