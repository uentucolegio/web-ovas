/* =========================================================
   OVA Fundamentos de diseño de interfaces · Familia Laboratorio de código
   Electiva Libre II · Unidad 1
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias y la evaluación.
   Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-fundamentos-de-diseno-de-interfaces-t1-v1',
        xpMax: 210,                                // 8 descubrimientos × 10 + misiones 40 + 40 + 50
        descubrimientos: ['uiux', 'capas', 'tokens', 'persona', 'flujo', 'heuristicas', 'contraste', 'login'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, I, descubrir, completarMision, registrar } = ova;

    /* Muestra un panel con una entrada suave. Fija el inicio y el final (fromTo):
       con from(), dos toques seguidos dejaban el panel invisible. */
    function aparecer(el, eje, distancia) {
        gsap.fromTo(el, { [eje]: distancia, opacity: 0 }, { [eje]: 0, opacity: 1, duration: .3, overwrite: true });
    }
    /* El mensaje del motor usa from(): se termina la animación anterior antes de mostrar otro */
    function retro(id, ok, html) {
        const r = $(`[data-retro="${id}"]`);
        gsap.killTweensOf(r); gsap.set(r, { clearProps: 'transform,opacity' });
        ova.retro(id, ok, html);
    }

    /* Marca un botón como visto y devuelve cuántos de su grupo ya se vieron */
    function marcarVisto(boton, selector) {
        boton.classList.add('visto');
        return $$(selector + '.visto', boton.closest('section')).length;
    }

    /* =====================================================
       Pregunta de comprobación: aparece al terminar de explorar
       (data-practica="id") y el descubrimiento llega al acertarla
       ===================================================== */
    function preguntar(id) {
        const p = $(`[data-practica="${id}"]`);
        if (!p.hidden) return;
        p.hidden = false; aparecer(p, 'y', 14);
        if (ova.MOVIL) p.scrollIntoView({ block: 'nearest' });
    }
    function comprobar(b) {
        const caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.popcion === caso.dataset.correcta;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal'); caso.classList.toggle('resuelto', ok);
        let ex = $('.p-explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'p-explica'; caso.appendChild(ex); }
        ex.innerHTML = ok ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('lightbulb')} ${caso.dataset.pista} Intenta otra vez.`;
        ex.classList.toggle('mal', !ok);
        if (ok) descubrir(b.closest('[data-practica]').dataset.practica, caso);
        else gsap.fromTo(caso, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
    }

    /* =====================================================
       C1 · UI o UX
       ===================================================== */
    function uiux(b) {
        const caja = b.closest('.decision'), tipo = caja.dataset.uiux, em = $('em', caja);
        if (caja.classList.contains('visto')) return;
        if (b.dataset.elige !== tipo) {
            b.classList.add('mal');
            em.innerHTML = `${I('triangle-alert')} ${tipo === 'ui' ? '¿Cambia los pasos para lograr el objetivo, o solo cómo se ve?' : '¿Es solo apariencia, o cambia lo que la persona puede lograr?'}`;
            gsap.fromTo(caja, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            return;
        }
        $$('button', caja).forEach(x => x.classList.remove('mal')); b.classList.add('ok');
        em.innerHTML = `${I(tipo === 'ux' ? 'route' : 'palette')} <b>${tipo.toUpperCase()}</b> · ${caja.dataset.porque}`;
        caja.classList.add(tipo);
        gsap.fromTo(caja, { scale: .94 }, { scale: 1, duration: .35, ease: 'back.out(2)' });
        if (marcarVisto(caja, '.decision') === 6) {
            const nota = $('[data-uiux-nota]'); nota.hidden = false;
            aparecer(nota, 'y', 16);
            descubrir('uiux', nota);
        }
    }

    /* =====================================================
       C2 · Las cinco capas de Garrett
       ===================================================== */
    const CAPAS = [
        { nombre: 'Estrategia', pregunta: '¿Qué necesita el usuario y qué busca el negocio?', entrega: 'Entrevistas, personas, objetivos', quien: 'UX research, producto' },
        { nombre: 'Alcance', pregunta: '¿Qué funciones y contenidos entran?', entrega: 'Historias de usuario, requisitos', quien: 'Producto, UX' },
        { nombre: 'Estructura', pregunta: '¿Cómo se organizan y conectan las pantallas?', entrega: 'Arquitectura de información, flujos', quien: 'UX' },
        { nombre: 'Esqueleto', pregunta: '¿Dónde va cada elemento en la pantalla?', entrega: 'Wireframes', quien: 'UX/UI' },
        { nombre: 'Superficie', pregunta: '¿Cómo se ve cada elemento?', entrega: 'Mockups, guía de estilos, tokens', quien: 'UI, frontend' }
    ];
    function capa(b) {
        const c = CAPAS[+b.dataset.capa];
        $$('.capa', b.parentNode).forEach(x => x.classList.toggle('activa', x === b));
        const d = $('[data-capa-detalle]');
        d.innerHTML = `<h3>${c.nombre}</h3>
            <p><span>Pregunta que responde</span>${c.pregunta}</p>
            <p><span>Entregable típico</span>${c.entrega}</p>
            <p><span>Responsable habitual</span>${c.quien}</p>`;
        aparecer(d, 'x', 20);
        if (marcarVisto(b, '.capa') === 5) preguntar('capas');
    }

    /* =====================================================
       C3 · Tokens de diseño
       ===================================================== */
    function marca(b) {
        const color = b.dataset.marca;
        $('[data-vista]').style.setProperty('--color-primario', color);
        $('[data-token-valor]').textContent = color;
        const linea = $('[data-token-linea]');
        linea.classList.add('activa');
        gsap.fromTo(linea, { x: -6 }, { x: 0, duration: .3 });
        gsap.fromTo($$('.vista-btn, .vista-etiqueta, .vista-enlace'), { scale: 1.12 }, { scale: 1, duration: .45, ease: 'back.out(2)' });
        if (color !== '#2563eb') preguntar('tokens');
    }

    /* =====================================================
       C4 · Persona
       ===================================================== */
    const DECISIONES = [
        'Diseño pensado primero para el celular y con pocos pasos: compra en trayectos cortos.',
        'La suscripción mensual se ofrece a la vista en la ficha del producto.',
        'El costo de envío se muestra antes de pedir datos de pago o registro.',
        'Páginas livianas que cargan con datos móviles y Nequi como medio de pago.',
        'Botones grandes al alcance del pulgar y colores con buen contraste bajo el sol.'
    ];
    function persona(b) {
        $$('.persona-dato', b.parentNode).forEach(x => x.classList.toggle('activa', x === b));
        const d = $('[data-persona-decision]');
        d.innerHTML = `${I('arrow-right')} <b>Decisión de diseño:</b> ${DECISIONES[+b.dataset.persona]}`;
        aparecer(d, 'y', 10);
        if (marcarVisto(b, '.persona-dato') === 5) {
            d.innerHTML += ` <span class="extra">Cada dato justifica al menos una decisión: así se construye una persona útil.</span>`;
            preguntar('persona');
        }
    }

    /* =====================================================
       C5 · Flujo en Mermaid
       ===================================================== */
    const CAMINOS = {
        feliz: { lineas: [0, 1, 2, 3, 6, 7, 8, 11, 12], nota: '<b>Camino feliz:</b> el correo es válido, el enlace está vigente y la persona termina con la sesión iniciada.' },
        correo: { lineas: [3, 4, 5], nota: '<b>Correo inválido:</b> el rombo sale por «No», muestra un mensaje junto al campo y regresa al formulario.' },
        enlace: { lineas: [8, 9, 10], nota: '<b>Enlace vencido:</b> pasaron más de 30 minutos. La pantalla ofrece reenviar y vuelve al formulario: nadie queda atrapado.' }
    };
    function camino(b) {
        const c = CAMINOS[b.dataset.camino];
        $$('[data-mm]').forEach(l => l.classList.toggle('activa', c.lineas.includes(+l.dataset.mm)));
        const n = $('[data-camino-nota]'); n.innerHTML = c.nota;
        aparecer(n, 'y', 10);
        if (marcarVisto(b, '[data-camino]') === 3) preguntar('flujo');
    }

    /* =====================================================
       C6 · Heurísticas de Nielsen
       ===================================================== */
    const HEURISTICAS = [
        ['Visibilidad del estado del sistema', 'El sistema informa qué está pasando, a tiempo.', 'Indicador «Paso 2 de 3» en el checkout; spinner al enviar un formulario.'],
        ['Correspondencia entre el sistema y el mundo real', 'Lenguaje y convenciones del usuario, no del sistema.', '«Dirección de entrega» en lugar de «shipping_address»; precios en COP con punto de miles.'],
        ['Control y libertad del usuario', 'Salidas claras y posibilidad de deshacer.', 'Botón «Deshacer» tras eliminar un producto del carrito.'],
        ['Consistencia y estándares', 'Mismas palabras y componentes para lo mismo.', 'El logo lleva siempre a /; el carrito siempre arriba a la derecha.'],
        ['Prevención de errores', 'El diseño evita el error antes de que ocurra.', 'Selector de fecha que no permite fechas pasadas para una cita.'],
        ['Reconocer antes que recordar', 'La información necesaria está a la vista.', 'Resumen del pedido visible mientras se llenan los datos de pago.'],
        ['Flexibilidad y eficiencia de uso', 'Atajos para usuarios expertos sin estorbar a los nuevos.', 'Atributo autocomplete en formularios; búsqueda con la tecla /.'],
        ['Diseño estético y minimalista', 'Cada elemento compite por atención; sobra lo irrelevante.', 'Formulario de registro con 4 campos en vez de 12.'],
        ['Ayudar a reconocer, diagnosticar y recuperarse de errores', 'Mensajes en lenguaje claro que indican la solución.', '«La contraseña debe tener al menos 12 caracteres» en lugar de «Error 422».'],
        ['Ayuda y documentación', 'Ayuda breve, buscable y orientada a la tarea.', 'Enlace «¿Cómo pago con PSE?» junto al método de pago.']
    ];
    function pintarHeuristicas() {
        $('[data-heuristicas]').innerHTML = HEURISTICAS.map((h, k) =>
            `<button type="button" class="heuristica" data-heuristica="${k}" aria-label="Heurística ${k + 1}: ${h[0]}"><b>${k + 1}</b></button>`).join('');
    }
    function heuristica(b) {
        const k = +b.dataset.heuristica, h = HEURISTICAS[k];
        $$('.heuristica').forEach(x => x.classList.toggle('activa', x === b));
        const d = $('[data-heuristica-detalle]');
        d.innerHTML = `<h3>${k + 1}. ${h[0]}</h3><p><span>Qué se verifica:</span> ${h[1]}</p><p><span>Ejemplo:</span> ${h[2]}</p>`;
        aparecer(d, 'y', 10);
        if (marcarVisto(b, '.heuristica') === 10) preguntar('heuristicas');
    }

    /* =====================================================
       C7 · Calculadora de contraste (fórmula de WCAG)
       ===================================================== */
    const canal = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const luminancia = hex => {
        const n = parseInt(hex.slice(1), 16);
        return 0.2126 * canal(n >> 16 & 255) + 0.7152 * canal(n >> 8 & 255) + 0.0722 * canal(n & 255);
    };
    const coloresProbados = new Set();
    function probarColor(hex, origen) {
        hex = hex.toLowerCase();
        const l1 = 1, l2 = luminancia(hex);                     // fondo blanco: L1 = 1
        const razon = (l1 + 0.05) / (l2 + 0.05);
        // Redondeo a dos decimales, sin mostrar 4.50 o 3.00 si en realidad no alcanza el mínimo
        let r = razon.toFixed(2);
        if ((r === '4.50' && razon < 4.5) || (r === '3.00' && razon < 3)) r = (+r - 0.01).toFixed(2);
        $('[data-lienzo]').style.color = hex;
        $('[data-razon]').textContent = r + ':1';
        $('[data-hex]').textContent = `${hex} sobre #ffffff`;
        const veredicto = (sel, ok) => {
            const li = $(`[data-veredicto="${sel}"]`);
            li.className = ok ? 'si' : 'no';
            $('em', li).innerHTML = ok ? `${I('circle-check')} Cumple` : `${I('ban')} No cumple`;
        };
        veredicto('normal', razon >= 4.5);
        veredicto('grande', razon >= 3);
        $$('.muestra').forEach(m => m.classList.toggle('activa', m.dataset.color === hex));
        gsap.fromTo($('[data-razon]'), { scale: 1.3 }, { scale: 1, duration: .4, ease: 'back.out(3)' });
        coloresProbados.add(hex);
        if (coloresProbados.size >= 3) descubrir('contraste', origen);
    }

    /* =====================================================
       C8 · Login inaccesible
       ===================================================== */
    const DEFECTOS = [
        { criterio: '3.3.2 Etiquetas o instrucciones (A)', problema: 'El placeholder desaparece al escribir, suele tener poco contraste y no todos los lectores de pantalla lo leen.', arreglo: '<code>&lt;label for="correo"&gt;</code> visible, con <code>type="email"</code> y <code>autocomplete="email"</code>.' },
        { criterio: '3.3.8 Autenticación accesible (AA)', problema: 'Impide pegar la clave desde un gestor de contraseñas: obliga a memorizar o transcribir.', arreglo: 'Quitar <code>onpaste</code> y usar <code>autocomplete="current-password"</code>.' },
        { criterio: '2.1.1 Teclado (A) y 4.1.2 Nombre, función, valor (A)', problema: 'No recibe foco con Tab, no responde a Enter ni a Espacio y el lector no lo anuncia como botón.', arreglo: '<code>&lt;button type="submit"&gt;Entrar&lt;/button&gt;</code>, sin ARIA.' },
        { criterio: 'Estructura del formulario', problema: 'Sin <code>&lt;form&gt;</code>, la tecla Enter no envía los datos.', arreglo: '<code>&lt;form action="/api/sesion" method="post"&gt;</code> dentro de <code>&lt;main&gt;</code>, con un <code>&lt;h1&gt;</code>.' }
    ];
    function defecto(b) {
        const k = +b.dataset.defecto, d = DEFECTOS[k];
        $$('.defecto').forEach(x => x.classList.toggle('activa', x === b));
        $$('[data-ln]').forEach(l => l.classList.toggle('activa', +l.dataset.ln === k));
        const p = $('[data-defecto-detalle]');
        p.innerHTML = `<h3>${d.criterio}</h3><p>${d.problema}</p><p class="arreglo">${I('wrench')} ${d.arreglo}</p>`;
        aparecer(p, 'y', 10);
        if (marcarVisto(b, '.defecto') === 4) preguntar('login');
    }

    /* =====================================================
       MISIÓN 1 · casos con pista y explicación
       ===================================================== */
    function mision1(b) {
        const caso = b.closest('.m3-caso'), grupo = b.closest('[data-mision]');
        if (caso.classList.contains('resuelto')) return;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        const total = $$('.m3-caso', grupo).length;
        if (b.dataset.op === caso.dataset.correcta) {
            b.classList.add('ok'); caso.classList.add('resuelto');
            gsap.fromTo(caso, { scale: 1.03 }, { scale: 1, duration: .4 });
            const resueltos = $$('.m3-caso.resuelto', grupo).length;
            if (resueltos === total) {
                const nueva = completarMision('m1', 'flujos', 40, b);
                retro('m1', true, `${I('circle-check')} ${nueva ? '¡Misión cumplida! Persona, historia y flujo están listos para diseñar.' : '¡Correcto! Ya habías completado esta misión.'}`);
            } else retro('m1', true, `${I('circle-check')} Bien: ${caso.dataset.porque} Llevas ${resueltos} de ${total}.`);
        } else {
            b.classList.add('mal');
            gsap.fromTo(caso, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            retro('m1', false, `${I('triangle-alert')} Pista: ${caso.dataset.pista}`);
        }
    }

    /* =====================================================
       MISIONES 2 y 3 · listas desplegables revisadas por el OVA
       ===================================================== */
    const CRITERIOS = ['1.1.1 Contenido no textual', '1.4.1 Uso del color', '1.4.3 Contraste (mínimo)', '2.1.1 Teclado', '2.4.7 Foco visible', '2.5.8 Tamaño del objetivo', '3.1.1 Idioma de la página', '3.3.2 Etiquetas o instrucciones', '3.3.8 Autenticación accesible'];
    const SEVERIDADES = ['0 · No es un problema', '1 · Cosmético', '2 · Menor', '3 · Mayor', '4 · Catastrófico'];
    function llenarSelects() {
        const elige = '<option value="">Elige…</option>';
        $$('[data-m2-campo]').forEach(s => { s.innerHTML = elige + HEURISTICAS.map((h, k) => `<option value="${k + 1}">${k + 1}. ${h[0]}</option>`).join(''); });
        $$('[data-m2-sev]').forEach(s => { s.innerHTML = elige + SEVERIDADES.map((t, k) => `<option value="${k}">${t}</option>`).join(''); });
        $$('[data-m3-campo]').forEach(s => { s.innerHTML = elige + CRITERIOS.map(c => `<option value="${c.split(' ')[0]}">${c}</option>`).join(''); });
        // Cada selector se llama como su hallazgo o defecto y tiene un estado en texto
        $$('[data-m2-campo], [data-m2-sev], [data-m3-campo]').forEach((s, k) => {
            const fila = s.closest('label'), texto = fila.firstElementChild;
            const estado = document.createElement('span');
            texto.id = `campo-${k}-texto`; estado.id = `campo-${k}-estado`; estado.className = 'estado-campo';
            fila.append(estado);
            s.setAttribute('aria-labelledby', texto.id);
            s.setAttribute('aria-describedby', estado.id);
            // Al cambiar la respuesta, el resultado anterior ya no vale
            s.addEventListener('change', () => {
                fila.classList.remove('ok', 'mal'); estado.textContent = ''; s.removeAttribute('aria-invalid');
            });
        });
    }
    function revisarSelects(id, selector, insignia, xp, textoOk) {
        const campos = $$(selector);
        let bien = 0, primeraPista = null;
        campos.forEach(s => {
            const ok = s.value === s.dataset.correcta;
            const fila = s.closest('label');
            fila.classList.toggle('ok', ok); fila.classList.toggle('mal', !ok);
            s.setAttribute('aria-invalid', String(!ok));
            $('.estado-campo', fila).innerHTML = ok ? `${I('circle-check')} Correcta` : `${I('triangle-alert')} ${s.value ? 'Revisa esta respuesta' : 'Falta elegir'}`;
            if (ok) bien++;
            else {
                if (!primeraPista) primeraPista = fila.dataset.pista;
                gsap.fromTo(fila, { x: -6 }, { x: 0, duration: .4, ease: 'elastic.out(1, .3)' });
            }
        });
        if (bien === campos.length) {
            const nueva = completarMision(id, insignia, xp, $(`[data-accion="${id}"]`));
            retro(id, true, `${I('circle-check')} ${nueva ? textoOk : '¡Correcto! Ya habías completado esta misión.'}`);
        } else retro(id, false, `${I('triangle-alert')} Tienes ${bien} de ${campos.length}. Pista para el primero por corregir: ${primeraPista}`);
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'En una app de domicilios, ¿cuál de estas decisiones es de UX y no de UI?', opciones: ['Usar un verde más oscuro en el botón «Pedir»', 'Permitir repetir el último pedido con un solo toque', 'Cambiar la tipografía del menú', 'Agregar sombra a las tarjetas de los restaurantes'], correcta: 1, bien: 'Cambia el recorrido: la persona logra su objetivo con menos pasos. Las demás son apariencia (UI).', mal: 'Pista: la UX mira si logras tu objetivo y cuánto te cuesta, no cómo se ve un elemento.', objetivo: 'o1' },
        { pregunta: 'Según Jesse James Garrett, ¿en qué capa se decide dónde va cada elemento de la pantalla, con wireframes?', opciones: ['Estrategia', 'Estructura', 'Esqueleto', 'Superficie'], correcta: 2, bien: 'El Esqueleto ubica los elementos; la Superficie decide cómo se ven.', mal: 'Pista: la Estructura conecta las pantallas y la Superficie define colores; la capa que buscas está entre las dos.', objetivo: 'o1' },
        { pregunta: 'Una proto-persona dice solo: «Andrés, 19 años, vive en Lorica». ¿Qué le falta para orientar el diseño?', opciones: ['Su foto y su color favorito', 'Su objetivo con el producto y sus frustraciones', 'Su número de documento', 'Nada: los datos demográficos bastan'], correcta: 1, bien: 'Sin objetivo ni frustraciones, ningún dato justifica una decisión de diseño.', mal: 'Pista: cada dato de la persona debe poder justificar al menos una decisión de diseño.', objetivo: 'o2' },
        { pregunta: 'En un flujo en Mermaid, ¿qué línea dibuja la decisión «¿Hay cupos?»?', opciones: ['cupos["¿Hay cupos?"]', 'cupos(["¿Hay cupos?"])', 'cupos{"¿Hay cupos?"}', 'cupos --> "¿Hay cupos?"'], correcta: 2, bien: 'Las llaves { } dibujan un rombo, la figura de las decisiones.', mal: 'Pista: ([ ]) es óvalo de inicio o fin y [ ] es una pantalla.', objetivo: 'o2' },
        { pregunta: 'Un formulario muestra «Error 422» cuando la contraseña es muy corta. ¿Qué heurística incumple?', opciones: ['Consistencia y estándares', 'Ayudar a reconocer, diagnosticar y recuperarse de errores', 'Flexibilidad y eficiencia de uso', 'Diseño estético y minimalista'], correcta: 1, bien: 'El mensaje debería decir cómo corregir: «La contraseña debe tener al menos 12 caracteres».', mal: 'Pista: el problema está en un mensaje de error que no ayuda a salir de él.', objetivo: 'o3' },
        { pregunta: 'En una evaluación heurística encuentras que nadie puede terminar el pago. ¿Qué severidad le asignas?', opciones: ['1, cosmético', '2, menor', '3, mayor', '4, catastrófico'], correcta: 3, bien: 'Impide la tarea principal: debe corregirse antes del lanzamiento.', mal: 'Pista: piensa en el impacto sobre la tarea. Si no se puede completar, es lo más grave.', objetivo: 'o3' },
        { pregunta: 'Un texto gris #999999 sobre blanco tiene una razón de contraste de 2.85:1. Para el nivel AA:', opciones: ['Cumple para texto normal y grande', 'Cumple solo para texto grande', 'No cumple ni para texto normal ni para grande', 'No se sabe sin pasar Lighthouse'], correcta: 2, bien: 'El texto normal pide 4.5:1 y el grande 3:1: 2.85 no alcanza ninguno.', mal: 'Pista: compara 2.85 con los dos mínimos: 4.5:1 y 3:1.', objetivo: 'o4' },
        { pregunta: 'Lighthouse le da 100 en accesibilidad a tu página. ¿Qué puedes concluir?', opciones: ['Que cumple WCAG 2.2 nivel AA', 'Que no halló fallos automáticos, pero aún debes probar con teclado y juzgar los textos alternativos', 'Que ya no hace falta probarla con teclado', 'Que solo falta revisar el contraste'], correcta: 1, bien: 'Lighthouse no juzga si un alt es correcto ni si el orden del foco tiene sentido.', mal: 'Pista: las herramientas automáticas detectan atributos y contraste, no el sentido de lo que hay.', objetivo: 'o4' },
        { pregunta: '¿Cuál es la mejor corrección para <div class="btn" onclick="enviar()">Enviar</div>?', opciones: ['Agregarle role="button" y tabindex="0"', 'Cambiarlo por <button type="submit">Enviar</button>', 'Darle un color de fondo más oscuro', 'Agregarle aria-label="Enviar"'], correcta: 1, bien: 'El elemento nativo recibe foco, responde a Enter y Espacio y se anuncia como botón, sin ARIA.', mal: 'Pista: si existe un elemento HTML nativo con esa función, se usa ese antes que ARIA.', objetivo: 'o5' }
    ];

    /* =====================================================
       ARRANQUE
       ===================================================== */
    function alClic(b) {
        if (b.dataset.elige) return uiux(b);
        if (b.dataset.popcion) return comprobar(b);
        if (b.dataset.capa) return capa(b);
        if (b.dataset.marca) return marca(b);
        if (b.dataset.persona) return persona(b);
        if (b.dataset.camino) return camino(b);
        if (b.dataset.heuristica) return heuristica(b);
        if (b.dataset.color) return probarColor(b.dataset.color, b);
        if (b.dataset.defecto) return defecto(b);
        if (b.dataset.op) return mision1(b);
    }

    pintarHeuristicas();
    llenarSelects();
    const propio = $('[data-color-propio]');
    propio.addEventListener('input', () => probarColor(propio.value, propio));

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            m2: () => revisarSelects('m2', '[data-m2-campo], [data-m2-sev]', 'inspector', 40, '¡Evaluación consolidada! Cada hallazgo tiene su heurística y su severidad.'),
            m3: () => revisarSelects('m3', '[data-m3-campo]', 'auditor', 50, '¡Auditoría completa! Los nueve defectos tienen su criterio WCAG.')
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya piensas como alguien que diseña para personas.', medio: 'Vas bien: repasa las láminas de las preguntas en las que fallaste.' }
        }
    });
})();
