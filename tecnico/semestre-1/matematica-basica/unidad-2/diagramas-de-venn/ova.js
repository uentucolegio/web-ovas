(() => {
  'use strict';
  const ova = OVA.crear({ clave: 'ova-tecnico-matematica-basica-diagramas-de-venn', xpMax: 114, descubrimientos: ['previo','operaciones','constructor'], xpDescubrimiento: 8, iconoDescubrimientos: 'search', textoInsignia: '¡Explorador de conjuntos!', colores: ['#fde047','#7dd3fc','#86efac','#f9a8d4'] });
  const { $, $$, descubrir, completarMision, retro, registrar } = ova;
  let datos = { A: new Set(), B: new Set(), C: new Set(), count: 2 };
  const clean = value => String(value ?? '').trim();
  const setFrom = value => new Set(String(value ?? '').split(',').map(clean).filter(Boolean));
  const union = (...sets) => new Set(sets.flatMap(s => [...s]));
  const inter = (a,b) => new Set([...a].filter(x => b.has(x)));
  const diff = (a,b) => new Set([...a].filter(x => !b.has(x)));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const list = s => [...s].sort((a,b) => a.localeCompare(b,'es'));
  function regionData() {
    const { A, B, C, count } = datos, U = union(A,B,...(count === 3 ? [C] : [])), out = [];
    if (count === 2) return [
      { id:'onlyA', label:'A − B · solo A', values:diff(A,B) },
      { id:'inter', label:'A ∩ B · ambos', values:inter(A,B) },
      { id:'onlyB', label:'B − A · solo B', values:diff(B,A) },
      { id:'outside', label:'U − (A ∪ B) · fuera', values:new Set() }
    ].map(r => Object.assign(r,{ universe: U }));
    const keys = ['100','010','001','110','101','011','111'];
    keys.forEach(key => { const values = new Set([...U].filter(x => `${A.has(x)?1:0}${B.has(x)?1:0}${C.has(x)?1:0}` === key)); out.push({ id:'r'+key, label:key === '111' ? 'A ∩ B ∩ C · los tres' : `Región ${key}`, values, universe:U }); });
    out.push({ id:'outside', label:'U − (A ∪ B ∪ C) · fuera', values:new Set(), universe:U }); return out;
  }
  function svgMarkup(selected = '') {
    const three = datos.count === 3;
    return `<svg class="venn-svg" viewBox="0 0 520 280" role="img" aria-label="Diagrama de Venn ${three ? 'de tres conjuntos' : 'de dos conjuntos'}"><rect x="8" y="8" width="504" height="264" rx="20" fill="#f0fdf4" stroke="#166534" stroke-width="3"/><circle cx="${three ? 205 : 205}" cy="140" r="92" fill="#7dd3fc" fill-opacity=".42" stroke="#0284c7" stroke-width="3" class="${selected.includes('A') ? 'active' : ''}"/><circle cx="${three ? 315 : 315}" cy="140" r="92" fill="#fde047" fill-opacity=".42" stroke="#a16207" stroke-width="3" class="${selected.includes('B') ? 'active' : ''}"/>${three ? '<circle cx="260" cy="80" r="92" fill="#f9a8d4" fill-opacity=".38" stroke="#be185d" stroke-width="3" class="'+(selected.includes('C')?'active':'')+'"/>' : ''}<text x="140" y="72" class="venn-label">A</text><text x="365" y="72" class="venn-label">B</text>${three ? '<text x="255" y="26" class="venn-label">C</text>' : ''}<text x="28" y="42" class="venn-universe">U</text></svg>`;
  }
  function renderVenn(selected = '') {
    const regions = regionData(), out = $('#venn-output');
    out.innerHTML = `<div class="venn-stage">${svgMarkup(selected)}<div class="region-buttons">${regions.map(r => `<button type="button" data-region="${r.id}" class="${r.id === selected ? 'active' : ''}" aria-pressed="${r.id === selected}">${esc(r.label)}</button>`).join('')}</div></div><p class="small-note">U se interpreta como el conjunto de elementos escritos en A, B${datos.count === 3 ? ' y C' : ''}. Para estudiar un complemento distinto, agrega esos elementos al universo en ambos listados.</p>`;
    $$('[data-region]', out).forEach(b => b.addEventListener('click', () => selectRegion(b.dataset.region)));
    if (selected) selectRegion(selected);
  }
  function selectRegion(id) {
    const r = regionData().find(x => x.id === id); if (!r) return;
    $$('[data-region]').forEach(b => { const ok = b.dataset.region === id; b.classList.toggle('active', ok); b.setAttribute('aria-pressed', ok); });
    const items = list(r.values); $('#operation-output').innerHTML = `<div class="output-head"><b>${esc(r.label)}</b><span class="status-pill">${items.length} elemento${items.length === 1 ? '' : 's'}</span></div><div class="element-chips">${items.length ? items.map(x => `<span>${esc(x)}</span>`).join('') : '<span class="muted">No hay elementos en esta región con los datos actuales.</span>'}</div><p>Interpretación: la región seleccionada contiene exactamente los elementos que cumplen la condición descrita.</p>`;
    const container = $('#venn-output'); if (container) container.querySelector('.venn-svg').outerHTML = svgMarkup(id);
  }
  function generate() { datos = { A:setFrom($('#set-a').value), B:setFrom($('#set-b').value), C:setFrom($('#set-c').value), count:Number($('#set-count').value) }; renderVenn(); descubrir('constructor', $('#venn-output')); }
  function op(name) {
    if (!datos.A.size && !datos.B.size) { $('#operation-output').innerHTML = '<p class="retro mal">Primero genera el diagrama con elementos.</p>'; return; }
    const A = datos.A, B = datos.B, result = name === 'union' ? union(A,B) : name === 'inter' ? inter(A,B) : name === 'diff' ? diff(A,B) : name === 'sym' ? union(diff(A,B),diff(B,A)) : diff(union(A,B), A);
    const labels = { union:'A ∪ B · unión', inter:'A ∩ B · intersección', diff:'A − B · diferencia', comp:'Aᶜ · complemento dentro de U', sym:'A △ B · diferencia simétrica' };
    $('#operation-output').innerHTML = `<div class="output-head"><b>${labels[name]}</b><span class="status-pill">${result.size} elementos</span></div><div class="element-chips">${list(result).map(x => `<span>${esc(x)}</span>`).join('') || '<span class="muted">Conjunto vacío</span>'}</div><p>${name === 'union' ? 'Incluye elementos de A, de B o de ambos.' : name === 'inter' ? 'Conserva solo los elementos compartidos.' : name === 'diff' ? 'Conserva lo que está en A, excluyendo lo que también está en B.' : name === 'comp' ? 'Toma los elementos del universo que no están en A.' : 'Incluye lo que está en exactamente uno de los conjuntos.'}</p>`;
  }
  function alClic(b) {
    const a = b.dataset.accion;
    if (a === 'descubrir-previo') { const ok = $$('[data-set-card].selected').length >= 2; retro('previo', ok, ok ? 'Correcto: el universo contiene el contexto total y las otras tarjetas describen conjuntos o una región.' : 'Selecciona al menos dos tarjetas para comparar universo, conjunto y región.'); if (ok) descubrir('previo', b); }
    if (a === 'descubrir-operaciones') descubrir('operaciones', b);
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
    { pregunta:'Un conjunto de tres círculos permite analizar:', opciones:['Solo una región','Ocho combinaciones de pertenencia, además del exterior','Solo complementos','Una ecuación'], correcta:1, bien:'Tres conjuntos generan regiones para cada combinación de pertenencia.', mal:'Cada elemento puede estar dentro o fuera de A, B y C.', objetivo:'o3' },
    { pregunta:'¿Qué justificación es más completa?', opciones:['“Lo sombreé porque sí”','“Es unión porque incluye A, B y el cruce”','“Es intersección porque hay dos círculos”','“Es complemento porque es verde”'], correcta:1, bien:'Una buena justificación nombra la operación y la región que incluye.', mal:'No basta el color: relaciona región, operación y elementos.', objetivo:'o3' }
  ];
  $$('[data-set-card]').forEach(b => b.addEventListener('click', () => { b.classList.toggle('selected'); $('#set-card-feedback').textContent = `${$$('[data-set-card].selected').length} tarjetas seleccionadas.`; }));
  $$('[data-op]').forEach(b => b.addEventListener('click', () => op(b.dataset.op)));
  ova.arrancar({ animaciones:{ portada: slide => registrar(gsap.fromTo($('.pizarra',slide),{rotation:-3,opacity:0,scale:.92},{rotation:0,opacity:1,scale:1,duration:.7,ease:'back.out(1.6)'})) }, alClic, quiz:{ preguntas:QUIZ, mezclarOpciones:true, mensajes:{ alto:'¡Excelente! Interpretas regiones y operaciones con claridad.', medio:'Buen avance. Revisa las pistas y vuelve a intentar.', bajo:'Repasa universo, unión, intersección y diferencia antes de reintentar.' } } });
})();
