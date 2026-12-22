(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-acceso-avanzado-datos-v2',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Cuál es el propósito principal de la paginación en una API REST?",
    "opciones": [
      "Mejorar el diseño visual de la aplicación",
      "Reducir la carga de datos enviados en cada respuesta y mejorar el rendimiento",
      "Aumentar la seguridad de la API",
      "Eliminar la necesidad de filtros"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "La paginación limita los datos enviados en cada respuesta.",
    "mal": "Piensa en una tienda con 5.000 productos: ¿conviene enviarlos todos en una sola respuesta?"
  },
  {
    "pregunta": "¿Qué tipo de relación existe entre un cliente y sus pedidos?",
    "opciones": [
      "Uno a Uno (1:1)",
      "Uno a Muchos (1:N)",
      "Muchos a Muchos (N:M)",
      "Sin relación"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Un cliente puede tener varios pedidos.",
    "mal": "Lee la relación en los dos sentidos: ¿cuántos pedidos puede tener un cliente?, ¿cuántos clientes tiene un pedido?"
  },
  {
    "pregunta": "¿Qué significa la 'A' en las propiedades ACID de las transacciones?",
    "opciones": [
      "Autenticación",
      "Atomicidad - todas las operaciones se completan o ninguna",
      "Autorización",
      "Algoritmo"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Atomicidad significa que la transacción se aplica completa o se revierte.",
    "mal": "Es la propiedad del «todo o nada»: si algo falla, no se aplica ningún cambio."
  },
  {
    "pregunta": "¿Cuál es la fórmula correcta para calcular el offset en paginación?",
    "opciones": [
      "offset = page * limit",
      "offset = (page + 1) * limit",
      "offset = (page - 1) * limit",
      "offset = page / limit"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "El desplazamiento es (página menos uno) por límite.",
    "mal": "Prueba con la página 1: no se salta ningún registro, así que el resultado debe ser 0."
  },
  {
    "pregunta": "¿Qué consulta usarías para obtener los productos con precio desde $500.000?",
    "opciones": [
      "GET /productos?precio=500000",
      "GET /productos?precioMax=500000",
      "GET /productos?precioMin=500000",
      "GET /productos?precio>500000"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "precioMin deja pasar los productos con un precio igual o superior al indicado.",
    "mal": "precioMax pone el tope. Aquí se pide desde qué valor empezar."
  },
  {
    "pregunta": "¿Cuál de las siguientes NO es una propiedad ACID?",
    "opciones": [
      "Atomicidad",
      "Consistencia",
      "Aislamiento",
      "Autenticación"
    ],
    "correcta": 3,
    "objetivo": "o1",
    "bien": "Las propiedades ACID son atomicidad, consistencia, aislamiento y durabilidad.",
    "mal": "ACID protege los datos de una transacción. Una de las opciones trata de comprobar quién es el usuario."
  },
  {
    "pregunta": "¿Qué tipo de relación existe entre estudiantes y cursos (un estudiante toma muchos cursos, un curso tiene muchos estudiantes)?",
    "opciones": [
      "Uno a Uno (1:1)",
      "Uno a Muchos (1:N)",
      "Muchos a Muchos (N:M)",
      "Sin relación"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "Los estudiantes y cursos se relacionan muchos a muchos.",
    "mal": "Lee la relación en los dos sentidos: si en ambos la respuesta es «muchos», ya sabes el tipo."
  },
  {
    "pregunta": "¿Qué capa concentra el acceso a la base de datos?",
    "opciones": [
      "Repositorio",
      "Ruta",
      "Interfaz"
    ],
    "correcta": 0,
    "objetivo": "o2",
    "bien": "El repositorio concentra el acceso a datos.",
    "mal": "Piensa en el componente que consulta y guarda entidades."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d1", "tipo": "desc", "libre": true, "fin": "¡Correcto! La ruta va primero y los parámetros pueden ir en cualquier orden."}, "orden2": {"total": 4, "id": "m3", "tipo": "mision", "fin": "¡Correcto! Completaste el recorrido."}};
const avanceSecuencia = {};
document.addEventListener('click', event => {
  const boton = event.target.closest('button[data-secuencia]');
  if (!boton) return;
  const id = boton.dataset.secuencia, cfg = secuencias[id], panel = boton.closest('[data-panel-secuencia]');
  if (!cfg || !panel) return;
  const estado = avanceSecuencia[id] || 0, salida = panel.querySelector('[data-estado-secuencia]');
  // «libre»: solo importa que la ruta (paso 0) vaya primero
  if (cfg.libre ? (estado === 0 && boton.dataset.paso !== '0') : boton.dataset.paso !== String(estado)) {
    salida.textContent = cfg.libre ? 'Empieza por la ruta: los parámetros van después de GET /productos.' : 'Ese paso todavía no corresponde. Revisa el paso anterior e inténtalo de nuevo.';
    return;
  }
  boton.disabled = true; avanceSecuencia[id] = estado + 1;
  const elegidos = panel.querySelector('[data-orden-elegido]');
  const elemento = document.createElement('li'); elemento.textContent = boton.textContent; elegidos.appendChild(elemento);
  if (avanceSecuencia[id] === cfg.total) {
    salida.textContent = cfg.fin;
    if (cfg.tipo === 'desc') ova.descubrir(cfg.id, boton);
    else ova.completarMision(cfg.id, cfg.id, 30, boton);
  } else salida.textContent = `Paso ${avanceSecuencia[id]} de ${cfg.total} correcto. Elige el siguiente.`;
});
document.addEventListener('click',event=>{const b=event.target.closest('[data-verificar-filtros]');if(!b)return;const nombres=['categoria','min','max','disponible','calificacion'], valores=nombres.map(n=>document.getElementById('filtro-'+n).value), retro=document.getElementById('retro-filtros');if(valores.some(v=>!v)){retro.textContent='Selecciona una opción en cada filtro.';return;}if(valores.join('|')!=='laptops|1500000|3500000|true|4'){retro.textContent='Revisa la categoría, ambos precios, la disponibilidad y la calificación solicitadas.';return;}retro.textContent='Correcto: GET /productos?categoria=laptops&precioMin=1500000&precioMax=3500000&disponible=true&calificacionMin=4';ova.completarMision('m1','m1',30,b);});

const { $, $$, I, descubrir } = ova;
    /* =====================================================
       DESCUBRIMIENTOS: una pregunta breve en la misma lámina;
       el XP llega al responderla bien.
       La primera opción es la correcta (se mezclan al mostrarlas).
       ===================================================== */
    const COMPRUEBA = {
        d2: { p: 'Un repartidor hace muchas entregas y cada entrega la hace un solo repartidor. ¿Qué relación es?', ops: [
            ['Uno a muchos (1:N)', 'Un repartidor tiene muchas entregas, y cada entrega pertenece a uno.'],
            ['Muchos a muchos (N:M)', 'Sería así si una misma entrega la hicieran varios repartidores.'],
            ['Uno a uno (1:1)', 'Sería así si cada repartidor hiciera una sola entrega.']] },
        d4: { p: 'Ya se descontó el inventario y se creó el pedido, pero falla el registro del pago. ¿Qué debe pasar?', ops: [
            ['Se deshacen también el descuento y el pedido', 'Es la atomicidad: la base queda como antes de empezar.'],
            ['Se conserva el pedido y se cobra después', 'Quedaría un pedido sin pago y un producto descontado: datos a medias.'],
            ['Se borra el pedido, pero no se devuelve el producto', 'El inventario quedaría mal: faltaría un producto que nadie compró.']] },
        d5: { p: 'La tienda decide que nadie puede comprar más de tres unidades. ¿En qué capa pones esa regla?', ops: [
            ['Servicio', 'Es una regla de negocio, y esa capa las coordina.'],
            ['Repositorio', 'El repositorio solo consulta y guarda datos. No decide las reglas de la tienda.'],
            ['Ruta', 'La ruta solo dirige la petición al controlador.']] }
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`);
        if (caja.dataset.lista) return;
        caja.dataset.lista = 'si';
        const ops = ova.mezclar(COMPRUEBA[id].ops.map((o, n) => `<button type="button" class="btn btn-suave" data-resp="${n}">${o[0]}</button>`));
        caja.innerHTML = `<p class="comprueba-p">${COMPRUEBA[id].p}</p><div class="comprueba-ops">${ops.join('')}</div><p class="comprueba-r"></p>`;
    }
    function responder(boton) {
        const caja = boton.closest('[data-comprueba]'), id = caja.dataset.comprueba;
        if (caja.dataset.lista === 'resuelta') return;
        const n = +boton.dataset.resp, bien = n === 0;
        $$('[data-resp]', caja).forEach(b => b.classList.remove('mal'));
        boton.classList.add(bien ? 'ok' : 'mal');
        $('.comprueba-r', caja).innerHTML = `${I(bien ? 'circle-check' : 'circle-help')} <b>${bien ? 'Correcto.' : 'Todavía no.'}</b> ${COMPRUEBA[id].ops[n][1]}`;
        if (bien) { caja.dataset.lista = 'resuelta'; descubrir(id, boton); }
    }

    function revisarOffset(boton) {
        const n = $('#offset-d3').value.trim(), bien = n === '20';
        const aviso = n === '' ? 'Escribe un número.' : bien ? '(3 - 1) × 10 = 20: la página 3 se salta 20 registros y empieza en el 21.' : n === '30' ? '30 es page × limit. Recuerda restar 1 a la página.' : 'Usa la fórmula: resta 1 a la página y multiplica por el límite.';
        $('[data-offset-retro]').innerHTML = `${I(bien ? 'circle-check' : 'circle-help')} <b>${bien ? 'Correcto.' : 'Todavía no.'}</b> ${aviso}`;
        if (bien) descubrir('d3', boton);
    }

ova.arrancar({alClic: b => { if (b.dataset.resp !== undefined) return responder(b); if (b.dataset.offset !== undefined) return revisarOffset(b); },alIniciar: () => Object.keys(COMPRUEBA).forEach(preguntar),quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
