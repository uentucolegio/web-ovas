(() => {
  'use strict';
  const ova = OVA.crear({ clave: 'ova-fundamentos-venn-piloto-v1', xpMax: 114, descubrimientos: ['previo','operaciones','constructor'], xpDescubrimiento: 8, iconoDescubrimientos: 'search', textoInsignia: '¡Explorador de conjuntos!', colores: ['#fde047','#7dd3fc','#86efac','#f9a8d4'] });
  const { $, $$, descubrir, completarMision, retro, registrar } = ova;
  let datos = { U: new Set(), A: new Set(), B: new Set(), C: new Set(), count: 2 };
  const clean = value => String(value ?? '').trim();
  const setFrom = value => new Set(String(value ?? '').split(',').map(clean).filter(Boolean));
  const union = (...sets) => new Set(sets.flatMap(s => [...s]));
  const inter = (a,b) => new Set([...a].filter(x => b.has(x)));
  const diff = (a,b) => new Set([...a].filter(x => !b.has(x)));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const list = s => [...s].sort((a,b) => a.localeCompare(b,'es'));
  // El universo incluye lo escrito en U y, por seguridad, todo lo escrito en los conjuntos en uso
  const universo = () => union(datos.U, datos.A, datos.B, ...(datos.count === 3 ? [datos.C] : []));
  // Cada región se identifica con 1 (dentro) o 0 (fuera) de A, B y C, en ese orden
  const NOMBRES = {
    2: { '10':'A − B · solo A', '11':'A ∩ B · ambos', '01':'B − A · solo B', '00':'U − (A ∪ B) · fuera' },
    3: { '100':'Solo A', '010':'Solo B', '001':'Solo C', '110':'A y B, sin C', '101':'A y C, sin B', '011':'B y C, sin A', '111':'A ∩ B ∩ C · los tres', '000':'U − (A ∪ B ∪ C) · fuera' }
  };
  const claveDe = x => [datos.A, datos.B, datos.C].slice(0, datos.count).map(s => s.has(x) ? '1' : '0').join('');
  function regionData() {
    return Object.entries(NOMBRES[datos.count]).map(([id, label]) => ({ id, label, values:new Set([...universo()].filter(x => claveDe(x) === id)) }));
  }
  const CIRCULOS = {
    2: [[205,140,92],[315,140,92]],
    3: [[212,172,76],[308,172,76],[260,96,76]]
  };
  let numeroSvg = 0;
  /** Dibuja el diagrama y colorea solo las regiones pedidas: recorta con los círculos incluidos y tapa los excluidos. */
  function svgMarkup(regiones = []) {
    const n = datos.count, cs = CIRCULOS[n], id = 'v' + (++numeroSvg), tonos = ['#7dd3fc','#fde047','#f9a8d4'], bordes = ['#0284c7','#a16207','#be185d'];
    const circulo = ([x,y,r], extra) => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`;
    const caja = extra => `<rect x="8" y="8" width="504" height="264" rx="20" ${extra}/>`;
    const defs = cs.map((k,i) => `<clipPath id="${id}c${i}">${circulo(k,'')}</clipPath><mask id="${id}m${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="280"><rect width="520" height="280" fill="#fff"/>${circulo(k,'fill="#000"')}</mask>`).join('');
    const zonas = regiones.map(k => [...k].reduce((dentro, v, i) => `<g ${v === '1' ? `clip-path="url(#${id}c${i})"` : `mask="url(#${id}m${i})"`}>${dentro}</g>`, caja('fill="#16a34a" fill-opacity=".72" data-zona="' + k + '"'))).join('');
    const rotulos = n === 3 ? [[128,250],[382,250],[348,48]] : [[118,66],[392,66]];
    const sel = regiones.map(k => NOMBRES[n][k]).join('; ');
    return `<svg class="venn-svg" viewBox="0 0 520 280" role="img" aria-label="Diagrama de Venn de ${n === 3 ? 'tres' : 'dos'} conjuntos${sel ? '. Regiones coloreadas: ' + sel : ''}"><defs>${defs}</defs>${caja('fill="#f0fdf4" stroke="#166534" stroke-width="3"')}${cs.map((k,i) => circulo(k, `fill="${tonos[i]}" fill-opacity=".3"`)).join('')}${zonas}${cs.map((k,i) => circulo(k, `fill="none" stroke="${bordes[i]}" stroke-width="3"`)).join('')}${rotulos.map(([x,y],i) => `<text x="${x}" y="${y}" text-anchor="middle" class="venn-label">${'ABC'[i]}</text>`).join('')}<text x="28" y="42" class="venn-universe">U</text></svg>`;
  }
  const fichas = s => list(s).map(x => `<span>${esc(x)}</span>`).join('') || '<span class="muted">Ningún elemento</span>';
  const cuantos = s => `${s.size} elemento${s.size === 1 ? '' : 's'}`;
  function renderVenn() {
    const out = $('#venn-output');
    out.innerHTML = `<div class="venn-stage"><div data-dibujo>${svgMarkup()}</div><div class="region-buttons">${regionData().map(r => `<button type="button" data-region="${r.id}" aria-pressed="false">${esc(r.label)}</button>`).join('')}</div></div><div data-region-salida><p class="small-note">Elige una región. Si escribes en ${datos.count === 3 ? 'A, B o C' : 'A o B'} a alguien que no está en U, se agrega al universo.</p></div>`;
    $$('[data-region]', out).forEach(b => b.addEventListener('click', () => selectRegion(b.dataset.region)));
    $('#op-venn').innerHTML = svgMarkup(); $('#operation-output').textContent = 'Elige una operación. Prueba al menos tres.';
    $$('[data-op]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
  }
  function selectRegion(id) {
    const r = regionData().find(x => x.id === id); if (!r) return;
    $$('[data-region]').forEach(b => { const ok = b.dataset.region === id; b.classList.toggle('active', ok); b.setAttribute('aria-pressed', ok); });
    $('[data-region-salida]').innerHTML = `<div class="output-head"><b>${esc(r.label)}</b><span class="status-pill">${cuantos(r.values)}</span></div><div class="element-chips">${fichas(r.values)}</div>`;
    $('[data-dibujo]').innerHTML = svgMarkup([id]);
  }
  function leer() { datos = { U:setFrom($('#set-u').value), A:setFrom($('#set-a').value), B:setFrom($('#set-b').value), C:setFrom($('#set-c').value), count:Number($('#set-count').value) }; renderVenn(); }
  function generate() { leer(); descubrir('constructor', $('#venn-output')); }
  const usadas = new Set();
  // Para cada operación, si una región entra o no según pertenezca a A y a B
  const REGLAS = { union:(a,b) => a || b, inter:(a,b) => a && b, diff:(a,b) => a && !b, comp:a => !a, sym:(a,b) => a !== b };
  function op(name) {
    const regla = REGLAS[name], result = new Set([...universo()].filter(x => regla(datos.A.has(x), datos.B.has(x))));
    $$('[data-op]').forEach(b => { const ok = b.dataset.op === name; b.classList.toggle('active', ok); b.setAttribute('aria-pressed', ok); });
    $('#op-venn').innerHTML = svgMarkup(Object.keys(NOMBRES[datos.count]).filter(k => regla(k[0] === '1', k[1] === '1')));
    usadas.add(name); if (usadas.size >= 3) $('#reto-operaciones').hidden = false;
    const labels = { union:'A ∪ B · unión', inter:'A ∩ B · intersección', diff:'A − B · diferencia', comp:'Aᶜ · complemento dentro de U', sym:'A △ B · diferencia simétrica' };
    $('#operation-output').innerHTML = `<div class="output-head"><b>${labels[name]}</b><span class="status-pill">${cuantos(result)}</span></div><div class="element-chips">${fichas(result)}</div><p>${name === 'union' ? 'Incluye elementos de A, de B o de ambos.' : name === 'inter' ? 'Conserva solo los elementos compartidos.' : name === 'diff' ? 'Conserva lo que está en A, excluyendo lo que también está en B.' : name === 'comp' ? 'Toma los elementos del universo que no están en A.' : 'Incluye lo que está en exactamente uno de los conjuntos.'}</p>`;
  }
  function alClic(b) {
    const a = b.dataset.accion;
    if (a === 'descubrir-previo') {
      const campos = $$('[data-clasifica]'), malos = campos.filter(s => s.value !== s.dataset.clasifica);
      campos.forEach(s => { s.classList.toggle('ok', !malos.includes(s)); s.classList.toggle('mal', malos.includes(s)); });
      retro('previo', !malos.length, malos.length ? `Aciertos: ${campos.length - malos.length} de ${campos.length}. «Todos los del curso» es el contexto completo; «Git y también Java» pide cumplir las dos condiciones.` : 'Correcto: U es el contexto total, A y B son conjuntos y A ∩ B es la región que comparten.');
      if (!malos.length) descubrir('previo', b);
    }
    if (b.dataset.retoOp) {
      const ok = b.dataset.retoOp === 'sym';
      retro('operaciones', ok, ok ? 'Correcto: A △ B deja fuera el cruce y conserva solo A y solo B.' : b.dataset.retoOp === 'union' ? 'La unión también incluye a quienes usan las dos. Vuelve a colorearla y mira el cruce.' : 'A − B deja solo a quienes usan Git. Faltan los que usan únicamente Java.');
      if (ok) descubrir('operaciones', b);
    }
    if (a === 'generar-venn') generate();
    if (a === 'comprobar-inter') { const ok = clean($('#inter-answer').value) === '2'; retro('m2', ok, ok ? 'Correcto: Beto y Cata pertenecen a los dos conjuntos.' : 'Pista: busca los nombres que aparecen en A y también en B.'); if (ok) completarMision('m2','m2',30,b); }
    if (a === 'comprobar-contexto') { const ok = $('#union-answer').value === 'ambos' && $('#region-answer').value === 'union'; retro('m3', ok, ok ? 'Muy bien: la unión incluye Git, Java o ambos y se representa sombreando ambos conjuntos.' : 'Pista: “o” incluye cada conjunto y el cruce; no es solo la parte común.'); if (ok) completarMision('m3','m3',30,b); }
  }
  const QUIZ = [
    { pregunta:'¿Qué representa el rectángulo del diagrama?', opciones:['Un conjunto vacío','El universo del problema','Solo la intersección','Una diferencia'], correcta:1, bien:'El universo contiene todos los elementos posibles del caso.', mal:'Piensa en el contexto total que contiene los círculos.', objetivo:'o1' },
    { pregunta:'A ∩ B reúne elementos que:', opciones:['Están en A o en B','Están fuera de ambos','Están en A y en B','Solo están en A'], correcta:2, bien:'La intersección exige pertenencia simultánea.', mal:'La palabra “y” es una pista para la zona común.', objetivo:'o2' },
    { pregunta:'A ∪ B incluye:', opciones:['A, B y su cruce','Solo el cruce','Solo A','El exterior'], correcta:0, bien:'La unión reúne todo lo que está en A, en B o en ambos.', mal:'La unión no elimina el cruce.', objetivo:'o2' },
    { pregunta:'A − B significa:', opciones:['Lo que está en B pero no A','Lo que está en A pero no B','Todo el universo','Solo lo común'], correcta:1, bien:'La diferencia conserva la parte exclusiva de A.', mal:'El orden importa: empieza leyendo A.', objetivo:'o2' },
    { pregunta:'El complemento Aᶜ depende de:', opciones:['Un universo definido','Solo el conjunto B','El número de círculos','Una matriz'], correcta:0, bien:'Sin universo no sabemos qué queda fuera de A.', mal:'Pregunta: ¿fuera de qué contexto se interpreta?', objetivo:'o1' },
    { pregunta:'Si A={Ana,Beto,Cata} y B={Beto,Cata,Elena}, A∩B es:', opciones:['{Ana,Elena}','{Beto,Cata}','{Ana,Beto,Cata,Elena}','∅'], correcta:1, bien:'Beto y Cata aparecen en ambos listados.', mal:'Compara las dos listas y conserva solo los repetidos.', objetivo:'o3' },
    { pregunta:'Un diagrama de tres círculos permite analizar:', opciones:['Seis regiones, dos por cada círculo','Ocho combinaciones de pertenencia, contando el exterior','Ocho regiones dentro de los círculos y una fuera','Tres regiones, una por círculo'], correcta:1, bien:'2 · 2 · 2 = 8: siete regiones dentro de los círculos y una fuera de los tres.', mal:'Cada elemento puede estar dentro o fuera de A, de B y de C. Multiplica las opciones.', objetivo:'o4' },
    { pregunta:'¿Qué justificación es más completa?', opciones:['“Lo sombreé porque sí”','“Es unión porque incluye A, B y el cruce”','“Es intersección porque hay dos círculos”','“Es complemento porque es verde”'], correcta:1, bien:'Una buena justificación nombra la operación y la región que incluye.', mal:'No basta el color: relaciona región, operación y elementos.', objetivo:'o5' }
  ];
  $$('[data-op]').forEach(b => b.addEventListener('click', () => op(b.dataset.op)));
  ova.arrancar({ animaciones:{ portada: slide => registrar(gsap.fromTo($('.pizarra',slide),{rotation:-3,opacity:0,scale:.92},{rotation:0,opacity:1,scale:1,duration:.7,ease:'back.out(1.6)'})) }, alClic, alIniciar: leer, quiz:{ preguntas:QUIZ, mezclarOpciones:true, mensajes:{ alto:'¡Excelente! Interpretas regiones y operaciones con claridad.', medio:'Buen avance. Revisa las pistas y vuelve a intentar.', bajo:'Repasa universo, unión, intersección y diferencia antes de reintentar.' } } });
})();
