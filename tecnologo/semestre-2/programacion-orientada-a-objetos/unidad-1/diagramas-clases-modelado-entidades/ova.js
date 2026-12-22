/* =========================================================
   OVA Diagramas de clases y modelado de entidades
   Familia Laboratorio de código (POO, unidad 1). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, las
   misiones por casos y la evaluación. Aquí va solo lo propio.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-diagramas-clases-uml-v1',
        xpMax: 150,                                  // misiones 30+30+10 y 8 descubrimientos de 10
        descubrimientos: ['uml', 'caja', 'visibilidad', 'metodo', 'multiplicidad', 'relaciones', 'biblioteca', 'errores'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, descubrir, registrar, retro } = ova;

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
        uml: { p: 'Dibujas «Cliente ── Pedido», sin tipos ni métodos, para hablar con el dueño del negocio. ¿Qué nivel es?',
            ops: ['Conceptual', 'Diseño', 'Implementación'], ok: 0,
            bien: 'Sí: solo muestra las ideas del negocio y cómo se relacionan.',
            mal: 'No hay tipos ni detalles del lenguaje. ¿Qué nivel trabaja solo con ideas?' },
        caja: { p: '¿En qué parte de la caja escribes <code>+ liberar(): void</code>?',
            ops: ['Arriba', 'En el centro', 'Abajo'], ok: 2,
            bien: 'Sí: es una operación, algo que la clase hace.',
            mal: 'Tiene paréntesis y retorno: es una acción. ¿Dónde van las acciones?' },
        visibilidad: { p: 'Solo la clase <code>Cuenta</code> debe ver su saldo. ¿Qué línea escribes?',
            ops: ['<code>+ saldo: double</code>', '<code>- saldo: double</code>', '<code># saldo: double</code>'], ok: 1,
            bien: 'Sí: el signo menos indica privado.',
            mal: 'El signo + abre el dato a todos y # lo abre a las subclases.' },
        metodo: { p: '«El hotel registra el número de cada habitación». ¿Qué haces con «número»?',
            ops: ['Lo convierto en clase', 'Lo dibujo como relación', 'Lo dejo como atributo de Habitacion'], ok: 2,
            bien: 'Sí: es un dato de la habitación, sin responsabilidades propias.',
            mal: '¿«Número» hace algo o tiene identidad propia? ¿O solo describe a otra cosa?' },
        multiplicidad: { p: 'Un recorrido en lancha por la Ciénaga Grande de Lorica puede tener ninguna o muchas reservas. ¿Qué escribes junto a Reserva?',
            ops: ['<code>1</code>', '<code>0..*</code>', '<code>1..*</code>'], ok: 1,
            bien: 'Sí: empieza en cero y no tiene tope.',
            mal: 'El recorrido puede existir sin reservas: el mínimo no es uno.' },
        relaciones: { p: 'Una Casa tiene habitaciones que no existen sin ella. ¿Qué línea usas?',
            ops: ['Composición ◆──', 'Asociación ──', 'Generalización ──▷'], ok: 0,
            bien: 'Sí: la parte depende del todo.',
            mal: 'La habitación no es un tipo de casa, y tampoco es independiente de ella.' },
        biblioteca: { p: 'Ana pidió tres libros en fechas distintas y cada préstamo registra un solo libro. ¿Cuántos objetos Prestamo hay?',
            ops: ['Ninguno: basta con Libro', 'Uno', 'Tres'], ok: 2,
            bien: 'Sí: cada préstamo conecta a Ana con un libro y una fecha.',
            mal: 'Cada préstamo registra un libro y su fecha. ¿Cuántas veces ocurrió?' },
        errores: { p: 'Un compañero dibujó la clase «Pagar». ¿Cómo la corriges?',
            ops: ['La convierto en atributo', 'La convierto en operación: <code>pagar()</code>', 'La dejo: pagar es importante'], ok: 1,
            bien: 'Sí: los verbos suelen ser operaciones de otra clase.',
            mal: '«Pagar» es una acción, no una cosa con identidad ni un dato.' }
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
    const NIVELES = [
        { t: 'Conceptual', x: 'Ideas del negocio: qué cosas existen y cómo se relacionan, sin tipos ni lenguaje.',
          c: 'Cliente ── Pedido\n// solo ideas del negocio' },
        { t: 'Diseño', x: 'Responsabilidades y tipos: qué recuerda y qué hace cada clase.',
          c: 'Pedido\n- total: double\n+ confirmar(): void' },
        { t: 'Implementación', x: 'Detalles del lenguaje: tipos exactos, visibilidad y colecciones concretas.',
          c: 'private List<Linea> lineas;\nprivate BigDecimal total;' }
    ];
    const verNiv = grupoTocable('niv', NIVELES, 'uml');

    const PARTES = [
        { t: 'Nombre', x: 'Arriba: qué es la clase. Un sustantivo singular que la identifica.',
          c: '┌──────────┐\n│   Sala   │  ← nombre\n└──────────┘' },
        { t: 'Atributos', x: 'Centro: qué recuerda. Visibilidad · nombre · tipo.',
          c: '- capacidad: int\n- ubicacion: String' },
        { t: 'Operaciones', x: 'Abajo: qué hace. Visibilidad · nombre · parámetros · retorno.',
          c: '+ reservar(fecha: Date): Boolean\n+ liberar(): void' }
    ];
    const verParte = grupoTocable('parte', PARTES, 'caja');

    const VISIB = [
        { t: '+ público', x: 'Todos lo ven: cualquier código puede usar el miembro.', c: '+ reservar(): Boolean' },
        { t: '− privado', x: 'Solo la clase lo ve: protege el estado interno.', c: '- saldo: double' },
        { t: '# protegido', x: 'La clase y sus subclases lo ven.', c: '# validar(): Boolean' },
        { t: '~ paquete', x: 'La clase y el paquete lo ven.', c: '~ revisarPermiso(): void' }
    ];
    const verVis = grupoTocable('vis', VISIB, 'visibilidad');

    const PASOS = [
        { t: '1. Lee', x: 'Comprende el problema antes de dibujar.', c: '«Un cine gestiona\n salas y funciones…»' },
        { t: '2. Subraya', x: 'Marca los sustantivos candidatos a clase.', c: 'cine, sala, función,\npelicula, duración, cartelera' },
        { t: '3. Filtra', x: 'Descarta duplicados y detalles: «duración» es atributo, no clase.', c: '✔ Pelicula ✔ Sala\n✘ duración ✘ cartelera' },
        { t: '4. Asigna', x: 'Reparte datos y responsabilidades a cada clase.', c: 'Pelicula: titulo, duracion\nSala: capacidad, numero' },
        { t: '5. Conecta', x: 'Dibuja relaciones y escribe las cantidades.', c: 'Sala 1 ── 0..* Funcion' }
    ];
    const verPaso = grupoTocable('paso', PASOS, 'metodo');

    const MULT = [
        { t: '1 — exactamente uno', x: 'Cada instancia participa con una y solo una del otro lado.', c: 'Prestamo ── 1 Usuario' },
        { t: '0..1 — ninguno o uno', x: 'Puede no existir o existir una sola vez.', c: 'Usuario ── 0..1 Reserva\n  activa' },
        { t: '* — cualquier cantidad', x: 'Desde ninguna hasta muchas.', c: 'Libro ── * Prestamo\n  historico' },
        { t: '1..* — uno o muchos', x: 'Al menos una instancia, sin tope.', c: 'Pedido ── 1..* LineaPedido' }
    ];
    const verMult = grupoTocable('mult', MULT, 'multiplicidad');

    const RELS = [
        { t: 'Asociación ──', x: 'Vínculo estable entre clases independientes.', c: 'Usuario ── realiza ── Reserva' },
        { t: 'Composición ◆──', x: 'La parte depende del todo: sin pedido no hay líneas de pedido.', c: 'Pedido ◆── LineaPedido\nPlantUML: Pedido *-- LineaPedido' },
        { t: 'Generalización ──▷', x: 'Una clase especializa a otra y hereda su estructura.', c: 'Estudiante ──▷ Persona\nPlantUML: Persona <|-- Estudiante' }
    ];
    const verRel = grupoTocable('rel', RELS, 'relaciones');

    const BIB = [
        { t: 'Entidades', x: 'Libro, Usuario y Préstamo: los sustantivos centrales del dominio.', c: 'class Libro\nclass Usuario\nclass Prestamo' },
        { t: 'Datos', x: 'Préstamo recuerda fechaInicio y fechaDevolución; Usuario puede solicitarPrestamo().', c: 'Prestamo\n- fechaInicio: Date\n- fechaDevolucion: Date' },
        { t: 'Relaciones', x: 'El Préstamo conecta quién recibió qué libro y cuándo.', c: 'Usuario ── solicita ── Prestamo\nPrestamo ── registra ── Libro' },
        { t: 'Cantidades', x: 'Un Libro participa en muchos préstamos históricos; cada préstamo registra un solo libro.', c: 'Usuario 1 ── 0..* Prestamo\nPrestamo * ── 1 Libro' }
    ];
    const verBib = grupoTocable('bib', BIB, 'biblioteca');

    const ERRORES = [
        { t: '✘ Todo sustantivo es clase', x: '✔ Pregunta si tiene identidad y responsabilidades; «nombre» suele ser atributo.' },
        { t: '✘ Líneas sin multiplicidad', x: '✔ Expresa las reglas de cantidad: 1, 0..1, *, 1..*.' },
        { t: '✘ Verbos como clases', x: '✔ Los verbos suelen inspirar operaciones: «confirmar» → confirmar().' },
        { t: '✘ Toda la base de datos', x: '✔ Muestra solo lo útil para el propósito del diagrama.' }
    ];
    const verErr = grupoTocable('err', ERRORES, 'errores');

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original contrarreloj
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué comunica principalmente un diagrama de clases?',
          opciones: ['Orden temporal', 'Estructura estática', 'Diseño visual de pantallas', 'Datos ejecutados'],
          correcta: 1, bien: 'Correcto. Representa tipos, miembros y relaciones.', mal: 'Representa tipos, miembros y relaciones.', objetivo: 'o1' },
        { pregunta: '¿En qué compartimento suelen aparecer los atributos?',
          opciones: ['Superior', 'Central', 'Fuera de la caja', 'En las flechas'],
          correcta: 1, bien: 'Correcto. Nombre arriba, atributos al centro y operaciones abajo.', mal: 'Nombre arriba, atributos al centro y operaciones abajo.', objetivo: 'o2' },
        { pregunta: '¿Qué significa − en UML?',
          opciones: ['Público', 'Privado', 'Protegido', 'Múltiple'],
          correcta: 1, bien: 'Correcto. El signo menos indica visibilidad privada.', mal: 'El signo menos indica visibilidad privada.', objetivo: 'o3' },
        { pregunta: '¿Qué multiplicidad significa uno o muchos?',
          opciones: ['0..1', '1', '1..*', '0'],
          correcta: 2, bien: 'Correcto. 1..* exige al menos una instancia.', mal: '1..* exige al menos una instancia.', objetivo: 'o3' },
        { pregunta: '¿Cuál candidato suele ser una clase?',
          opciones: ['precio', 'confirmar', 'Cliente', 'rápidamente'],
          correcta: 2, bien: 'Correcto. Una entidad con identidad y responsabilidades es buen candidato.', mal: 'Una entidad con identidad y responsabilidades es buen candidato.', objetivo: 'o2' },
        { pregunta: '¿Qué relación modela mejor Pedido y LíneaPedido dependiente?',
          opciones: ['Composición', 'Generalización', 'Ninguna', 'Herencia múltiple'],
          correcta: 0, bien: 'Correcto. La composición expresa dependencia fuerte entre parte y todo.', mal: 'La composición expresa dependencia fuerte entre parte y todo.', objetivo: 'o3' },
        { pregunta: 'En + reservar(fecha: Date): Boolean, Boolean es…',
          opciones: ['Visibilidad', 'Parámetro', 'Tipo de retorno', 'Clase relacionada'],
          correcta: 2, bien: 'Correcto. Después de los dos puntos finales aparece el retorno.', mal: 'Después de los dos puntos finales aparece el retorno.', objetivo: 'o2' },
        { pregunta: 'Usuario 1 — 0..* Reserva significa…',
          opciones: ['Cada usuario debe tener una reserva', 'Un usuario puede no tener o tener muchas reservas', 'Una reserva tiene muchos usuarios obligatorios', 'No existe relación'],
          correcta: 1, bien: 'Correcto. 0..* permite desde ninguna hasta muchas.', mal: '0..* permite desde ninguna hasta muchas.', objetivo: 'o3' },
        { pregunta: '¿Por qué conviene filtrar sustantivos del relato?',
          opciones: ['Todo sustantivo debe ser clase', 'Algunos son atributos o detalles irrelevantes', 'UML prohíbe atributos', 'Para eliminar relaciones'],
          correcta: 1, bien: 'Correcto. El modelado conserva conceptos con identidad y responsabilidad.', mal: 'El modelado conserva conceptos con identidad y responsabilidad.', objetivo: 'o2' },
        { pregunta: '¿Qué fragmento PlantUML expresa composición?',
          opciones: ['Pedido *-- LineaPedido', 'Pedido <|-- LineaPedido', 'Pedido ..> LineaPedido', 'Pedido # LineaPedido'],
          correcta: 0, bien: 'Correcto. PlantUML usa *-- para composición.', mal: 'PlantUML usa *-- para composición.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        if (b.dataset.niv !== undefined) return verNiv(b);
        if (b.dataset.parte !== undefined) return verParte(b);
        if (b.dataset.vis !== undefined) return verVis(b);
        if (b.dataset.paso !== undefined) return verPaso(b);
        if (b.dataset.mult !== undefined) return verMult(b);
        if (b.dataset.rel !== undefined) return verRel(b);
        if (b.dataset.bib !== undefined) return verBib(b);
        if (b.dataset.err !== undefined) return verErr(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.caja-uml', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {},
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Diagramas de clases y modelado UML dominados.' }
        }
    });
})();
