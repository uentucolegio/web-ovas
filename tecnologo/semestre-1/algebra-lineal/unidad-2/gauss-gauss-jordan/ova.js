(() => {
  'use strict';
  const ova = OVA.crear({
    clave: 'ova-algebra-lineal-gauss-gj-piloto-v1',
    xpMax: 114,
    descubrimientos: ['previo', 'gauss', 'comparacion'],
    xpDescubrimiento: 8,
    iconoDescubrimientos: 'search',
    textoInsignia: '¡Explorador de matrices!',
    colores: ['#fde047', '#7dd3fc', '#86efac', '#f9a8d4']
  });
  const { $, $$, mezclar, descubrir, completarMision, retro, registrar } = ova;

  const n = value => {
    const t = String(value ?? '').trim().replace(/−/g, '-').replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
  };
  const clean = x => Math.abs(x) < 1e-9 ? 0 : Math.round(x * 10000) / 10000;
  const fmt = x => String(clean(x)).replace('-', '−');
  const readMatrix = () => ['g-a','g-b','g-c','g-d','g-e','g-f'].map(id => n($('#' + id).value));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function matrixHTML(m) {
    return `<table class="matrix-table" aria-label="Matriz aumentada"><tbody>${m.map(r => `<tr>${r.map((v,i) => `<td class="${i === r.length - 1 ? 'aug' : ''}">${esc(fmt(v))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function rank(m) {
    const a = m.map(r => r.slice()), rows = a.length, cols = a[0].length - 1;
    let pivot = 0;
    for (let c = 0; c < cols && pivot < rows; c++) {
      let p = pivot;
      while (p < rows && Math.abs(a[p][c]) < 1e-9) p++;
      if (p === rows) continue;
      [a[pivot], a[p]] = [a[p], a[pivot]];
      const q = a[pivot][c]; for (let j = c; j <= cols; j++) a[pivot][j] /= q;
      for (let i = 0; i < rows; i++) if (i !== pivot) { const f = a[i][c]; for (let j = c; j <= cols; j++) a[i][j] -= f * a[pivot][j]; }
      pivot++;
    }
    return { r: pivot, augmented: a.some(row => row.slice(0, cols).every(v => Math.abs(v) < 1e-9) && Math.abs(row[cols]) > 1e-9) ? pivot + 1 : pivot };
  }
  function solve(matrix, jordan) {
    const a = matrix.map(r => r.slice()), steps = [{ label: 'Matriz inicial', m: a.map(r => r.slice()) }];
    let row = 0;
    const cols = a[0].length - 1;
    for (let col = 0; col < cols && row < a.length; col++) {
      let p = row;
      for (let i = row + 1; i < a.length; i++) if (Math.abs(a[i][col]) > Math.abs(a[p][col])) p = i;
      if (Math.abs(a[p][col]) < 1e-9) continue;
      if (p !== row) { [a[p], a[row]] = [a[row], a[p]]; steps.push({ label: `F${row + 1} ↔ F${p + 1}`, m: a.map(r => r.slice()) }); }
      const pivot = a[row][col];
      if (Math.abs(pivot - 1) > 1e-9) { for (let j = col; j <= cols; j++) a[row][j] /= pivot; steps.push({ label: `F${row + 1} ← F${row + 1} ÷ ${fmt(pivot)}`, m: a.map(r => r.slice()) }); }
      const targets = jordan ? [...Array(a.length).keys()].filter(i => i !== row) : [...Array(a.length).keys()].filter(i => i > row);
      targets.forEach(i => { const f = a[i][col]; if (Math.abs(f) > 1e-9) { for (let j = col; j <= cols; j++) a[i][j] -= f * a[row][j]; steps.push({ label: `F${i + 1} ← F${i + 1} − (${fmt(f)})F${row + 1}`, m: a.map(r => r.slice()) }); } });
      row++;
    }
    const info = rank(matrix), det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
    let type = 'solución única', solution = '';
    if (info.augmented > info.r) type = 'sistema incompatible';
    else if (info.r < cols) type = 'infinitas soluciones';
    else {
      const sol = Array(cols).fill(0);
      if (jordan) for (let i = 0; i < cols; i++) sol[i] = a[i][cols];
      else for (let i = cols - 1; i >= 0; i--) { let pivot = i; while (pivot < a.length && Math.abs(a[pivot][i]) < 1e-9) pivot++; if (pivot >= a.length) continue; let rhs = a[pivot][cols]; for (let j = i + 1; j < cols; j++) rhs -= a[pivot][j] * sol[j]; sol[i] = rhs / a[pivot][i]; }
      solution = `x = ${fmt(sol[0])}, y = ${fmt(sol[1])}`;
    }
    return { a, steps, type, solution, det };
  }
  function renderResult(result, method) {
    const out = $('#gauss-output');
    out.innerHTML = `<div class="output-head"><b>${method}</b><span class="status-pill">${result.type}</span></div><div class="steps-list">${result.steps.map((s,i) => `<article><span>${i + 1}</span><div><b>${esc(s.label)}</b>${matrixHTML(s.m)}</div></article>`).join('')}</div><div class="answer-box"><b>Lectura final</b><p>${result.solution || 'La fila final indica que las restricciones no determinan una solución única.'}</p><small>Determinante de la matriz de coeficientes: ${fmt(result.det)}.</small></div>`;
  }
  function resolver(jordan) {
    const vals = readMatrix();
    if (vals.some(v => Number.isNaN(v))) { $('#gauss-output').innerHTML = '<p class="retro mal">Completa los seis valores con números. Puedes usar coma o punto decimal.</p>'; return; }
    renderResult(solve([[vals[0], vals[1], vals[2]], [vals[3], vals[4], vals[5]]], jordan), jordan ? 'Ruta Gauss-Jordan · RREF' : 'Ruta Gauss · REF');
  }
  function seleccionarTipo(b) {
    const textos = { unica: '<b>SCD · solución única.</b> Hay un pivote para cada variable y los valores quedan determinados.', infinitas: '<b>SCI · infinitas soluciones.</b> La fila nula deja al menos una variable libre.', ninguna: '<b>SI · sin solución.</b> La fila [0 0 | k], con k distinto de cero, equivale a una contradicción.' };
    $('#tipo-feedback').className = 'retro ok'; $('#tipo-feedback').innerHTML = textos[b.dataset.tipo];
  }
  /* Pregunta breve de cada descubrimiento: la primera opción es la correcta (se mezclan) */
  const K = { retos: {
    gauss: { q: 'Al escalonar quedan 2x + y = 11 y −5y = −25. ¿Cómo terminas?', ops: [
      ['y = 5; al sustituir, x = 3', '¡Bien! Se empieza por la última fila y luego se sustituye hacia arriba.'],
      ['y = −5; al sustituir, x = 8', 'Negativo entre negativo da positivo: −25 ÷ (−5) = 5.'],
      ['y = 5; al sustituir, x = 8', 'El valor de y está bien. Ahora 2x + 5 = 11: resta 5 y divide entre 2.']] },
    comparacion: { q: 'La matriz final es [1 0 | 4], [0 1 | −2]. ¿Qué método se usó y cuál es la solución?', ops: [
      ['Gauss-Jordan: x = 4, y = −2', '¡Bien! Hay ceros arriba y abajo de cada pivote: la respuesta se lee directamente.'],
      ['Gauss: falta sustituir hacia atrás', 'Ya hay cero también encima del segundo pivote: no queda nada por sustituir.'],
      ['Gauss-Jordan: x = −2, y = 4', 'El método está bien. La primera fila dice 1x + 0y = 4.']] }
  } };

  /* =====================================================
     COMPROBACIÓN DE LOS DESCUBRIMIENTOS (configurada en K)
     retos: pregunta breve de cada descubrimiento; aparece tras explorar
     ===================================================== */
  const animar = (el, desde, hasta) => { if (el && el.offsetParent) registrar(gsap.fromTo(el, desde, hasta)); };
  const sacudir = b => gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });

  function pedirComprobacion(id) {
      const c = $(`[data-reto="${id}"]`); if (!c || !c.hidden) return false;
      c.hidden = false;
      animar(c, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 });
      return true;
  }
  /* Botón «Comprobar lo que aprendí»: muestra la pregunta y le pasa el foco */
  function comprobar(b) {
      const id = b.dataset.id;
      if (pedirComprobacion(id)) { b.hidden = true; $(`[data-reto="${id}"]`).focus({ preventScroll: true }); }
  }
  function pintarReto(id, r) {
      const c = $(`[data-reto="${id}"]`); if (!c) return;
      c.tabIndex = -1;
      c.innerHTML = `<p class="reto-q">${r.q}</p><div class="reto-ops">${mezclar(r.ops.map((o, i) => ({ t: o[0], i }))).map(o => `<button type="button" class="reto-op" data-reto-op="${id}|${o.i}">${o.t}</button>`).join('')}</div><p class="retro" data-reto-retro="${id}" aria-live="polite"></p>`;
  }
  function responderReto(b) {
      const [id, i] = b.dataset.retoOp.split('|'), o = K.retos[id].ops[+i], ok = +i === 0;
      $$(`[data-reto-op^="${id}|"]`).forEach(x => x.classList.remove('mal'));
      b.classList.add(ok ? 'ok' : 'mal');
      const r = $(`[data-reto-retro="${id}"]`);
      r.className = 'retro ' + (ok ? 'ok' : 'mal'); r.innerHTML = o[1];
      if (!ok) return sacudir(b);
      $$(`[data-reto-op^="${id}|"]`).forEach(x => { x.disabled = true; });
      descubrir(id, b);
  }
  function alClic(b) {
    if (b.dataset.retoOp) return responderReto(b);
    const a = b.dataset.accion;
    if (a === 'descubrir-previo') {
      const ids = ['sistema', 'matriz', 'solucion'], bien = ids.filter(id => {
        const s = $('#rel-' + id), ok = s.value === id;
        s.closest('.match-card').classList.toggle('selected', ok);
        return ok;
      }).length;
      if (bien === ids.length) { descubrir('previo', b); retro('previo', true, '¡Bien! El sistema, la matriz y la pareja solución son tres vistas del mismo problema.'); }
      else retro('previo', false, `${bien} de 3 correctas. Pista: la matriz no escribe las letras, y la solución son los valores de x e y.`);
    }
    if (a === 'comprobar') comprobar(b);
    if (a === 'resolver-gauss') resolver(false);
    if (a === 'resolver-jordan') resolver(true);
    if (a === 'comprobar-factor') {
      const ok = Math.abs(n($('#factor-respuesta').value) - 1.5) < 1e-9;
      retro('m2', ok, ok ? 'Correcto: 3 − 1,5·2 = 0, por eso el 3 de la segunda fila queda en cero.' : 'Pista: busca el número que multiplicado por 2 produce 3.');
      if (ok) completarMision('m2', 'm2', 30, b);
    }
    if (a === 'comprobar-decision') {
      const ok = $('#decision-1').value === 'jordan' && $('#decision-2').value === 'incompatible';
      retro('m3', ok, ok ? 'Decisión justificada: RREF permite leer directamente y una fila contradictoria declara incompatibilidad.' : 'Pista: para leer directamente usa Gauss-Jordan; [0 0 | k] con k ≠ 0 es una contradicción.');
      if (ok) completarMision('m3', 'm3', 30, b);
    }
  }
  const QUIZ = [
    { pregunta: '¿Qué contiene una matriz aumentada?', opciones: ['Solo la matriz de coeficientes', 'Coeficientes y términos independientes', 'Solo los resultados', 'Las soluciones ya calculadas'], correcta: 1, bien: 'La matriz aumentada reúne [A|b] para operar el sistema completo.', mal: 'Recuerda que la columna derecha conserva los términos independientes.', objetivo: 'o2' },
    { pregunta: '¿Cuál es una operación elemental por filas?', opciones: ['Cambiar una columna sin avisar', 'Multiplicar una fila por un número distinto de cero', 'Borrar una variable', 'Cambiar solo una entrada'], correcta: 1, bien: 'Multiplicar una fila por un escalar no nulo conserva el conjunto solución.', mal: 'La operación debe aplicarse a toda la fila.', objetivo: 'o3' },
    { pregunta: 'Gauss termina normalmente en:', opciones: ['Forma escalonada (REF)', 'Forma escalonada reducida (RREF)', 'La matriz identidad', 'Una matriz sin términos independientes'], correcta: 0, bien: 'Gauss busca ceros debajo de los pivotes y luego usa sustitución regresiva.', mal: 'Distingue REF de RREF: Gauss no necesita limpiar arriba.', objetivo: 'o4' },
    { pregunta: 'Gauss-Jordan continúa hasta:', opciones: ['Eliminar únicamente la primera fila', 'Forma escalonada reducida (RREF)', 'Tener ceros solo debajo de los pivotes', 'Hacer todos los pivotes cero'], correcta: 1, bien: 'En RREF cada pivote es 1 y su columna queda limpia.', mal: 'La meta es que cada pivote tenga ceros arriba y abajo.', objetivo: 'o4' },
    { pregunta: 'La fila [0 0 | 5] indica:', opciones: ['Solución única', 'Variable libre', 'Sistema incompatible', 'Una fila nula'], correcta: 2, bien: 'Representa 0 = 5, una contradicción.', mal: 'Una constante no nula a la derecha de ceros no puede cumplirse.', objetivo: 'o5' },
    { pregunta: 'La fila [0 0 | 0] puede indicar:', opciones: ['Variables libres', 'Contradicción', 'Que no hay sistema', 'Que todos los pivotes son 2'], correcta: 0, bien: 'Una fila nula no agrega restricción; puede quedar una variable libre.', mal: 'Compara la constante derecha: aquí también es cero.', objetivo: 'o5' },
    { pregunta: '¿Cuándo es útil intercambiar filas?', opciones: ['Cuando el pivote elegido es cero', 'Siempre antes de operar', 'Para cambiar las variables', 'Solo en sistemas incompatibles'], correcta: 0, bien: 'Un intercambio permite usar otra fila con entrada no nula como pivote.', mal: 'El intercambio conserva el sistema, pero resuelve un pivote inadecuado.', objetivo: 'o3' },
    { pregunta: '¿Qué método permite leer x e y directamente de la matriz final?', opciones: ['Gauss, sin más pasos', 'Gauss-Jordan', 'Ninguno: siempre hay que sustituir', 'Intercambiar filas'], correcta: 1, bien: 'La forma reducida deja la identidad a la izquierda y las soluciones a la derecha.', mal: 'Busca el método que limpia también por encima de los pivotes.', objetivo: 'o4' },
    { pregunta: '¿En cuál caso conviene más la eliminación matricial?', opciones: ['Una sola ecuación con una incógnita', 'Hallar el área de un rectángulo', 'Cuatro ecuaciones lineales con cuatro incógnitas', 'Una ecuación con x²'], correcta: 2, bien: 'Con varias ecuaciones lineales e incógnitas, la matriz da un procedimiento ordenado.', mal: 'Busca un sistema: varias ecuaciones lineales a la vez.', objetivo: 'o1' }
  ];
  $$('[data-tipo]').forEach(b => b.addEventListener('click', () => seleccionarTipo(b)));
  ova.arrancar({
    animaciones: { portada: slide => registrar(gsap.fromTo($('.pizarra', slide), { rotation: -3, opacity: 0, scale: .92 }, { rotation: 0, opacity: 1, scale: 1, duration: .7, ease: 'back.out(1.6)' })) },
    alClic,
    alIniciar: () => Object.entries(K.retos).forEach(([id, r]) => pintarReto(id, r)),
    quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Puedes justificar la eliminación matricial.', medio: 'Buen avance. Revisa las retroalimentaciones y vuelve a intentar.', bajo: 'Repasa matriz aumentada, pivotes y tipos de sistema antes de reintentar.' } }
  });
})();
