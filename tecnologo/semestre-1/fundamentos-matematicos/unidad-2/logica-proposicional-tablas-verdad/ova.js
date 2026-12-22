(()=>{'use strict';const ova=OVA.crear({clave:'ova-fundamentos-matematicos-logica-proposicional-tablas-verdad-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,descubrir,completarMision,retro,registrar}=ova;const n=v=>{const x=Number(String(v??'').trim().replace(',','.').replace('−','-')||NaN);return Number.isFinite(x)?x:NaN};const f=x=>{if(!Number.isFinite(x))return '—';return (Math.abs(x)<1e-9?0:Math.round(x*10000)/10000).toString().replace('-', '−').replace('.', ',')};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function field(id,label,value){return '<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'"></label>'}function controls(){const t='logic';let h='<div class="campos-lab">';if(t==='vector')h+=field('v-x','v₁',3)+field('v-y','v₂',4);else if(t==='matrixOps')h+=field('a11','A₁₁',1)+field('a12','A₁₂',2)+field('a21','A₂₁',3)+field('a22','A₂₂',4)+field('b11','B₁₁',2)+field('b12','B₁₂',0)+field('b21','B₂₁',1)+field('b22','B₂₂',2);else if(t==='systems')h+=field('a11','a₁₁',1)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',-1)+field('rhs1','b₁',2)+field('rhs2','b₂',0);else if(t==='determinant')h+=field('a11','a₁₁',2)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',1)+field('a13','a₁₃',0)+field('a23','a₂₃',1)+field('a31','a₃₁',3)+field('a32','a₃₂',0)+field('a33','a₃₃',2);else if(t==='transform'||t==='decomp'||t==='eigen')h+=field('a11','a₁₁',2)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',1);else if(t==='vector3')h+=field('u1','u₁',1)+field('u2','u₂',0)+field('u3','u₃',0)+field('w1','w₁',0)+field('w2','w₂',1)+field('w3','w₃',0);else if(t==='equation')h+=field('eq-a','a',3)+field('eq-b','b',2)+field('eq-c','c',14)+field('ineq','valor de prueba',-4);else if(t==='functions')h+=field('fx','x',2);else if(t==='logic')h+='<label>p<select id="lp"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label><label>q<select id="lq"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label>';else if(t==='sets')h+=field('set-a','A (separa con comas)','ana,beto,cata')+field('set-b','B (separa con comas)','beto,dani');else if(t==='complex')h+=field('z1r','Re(z₁)',2)+field('z1i','Im(z₁)',3)+field('z2r','Re(z₂)',1)+field('z2i','Im(z₂)',-1);else if(t==='series')h+=field('first','a₁',3)+field('step','d o r',2)+field('terms','n',5);else if(t==='limits')h+='<label>Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option></select></label>'+field('terms','n',20);h+='</div><button class="btn" type="button" data-accion="calcular">Calcular</button>';return h}function val(id){return n($('#'+id)?.value)}function calculate(){const t='logic';let out='';if($$('#lab-controls input').some(i=>!Number.isFinite(n(i.value)))){$('#lab-output').innerHTML='<p>Escribe un número en cada casilla. Puedes usar coma decimal.</p>';return}if(t==='vector'){const x=val('v-x'),y=val('v-y');out='<h3>Resultado</h3><p>v = ('+f(x)+', '+f(y)+') · norma ‖v‖ = <b>'+f(Math.hypot(x,y))+'</b></p><p>Interpretación: longitud del vector en el plano.</p>'}else if(t==='matrixOps'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),e=val('b11'),g=val('b12'),h=val('b21'),i=val('b22');out='<h3>Producto A·B</h3>'+mat([[a*e+b*h,a*g+b*i],[c*e+d*h,c*g+d*i]])+'<p>Cada entrada combina una fila de A con una columna de B; solo es válido si las dimensiones son compatibles.</p>'}else if(t==='vector3'){const u=[val('u1'),val('u2'),val('u3')],w=[val('w1'),val('w2'),val('w3')];const dot=u[0]*w[0]+u[1]*w[1]+u[2]*w[2],nu=Math.hypot(...u),nw=Math.hypot(...w),ang=(nu===0||nw===0)?NaN:Math.acos(Math.min(1,Math.max(-1,dot/(nu*nw))))*180/Math.PI;const cross=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];out='<h3>Lectura geométrica</h3><p>u·w = <b>'+f(dot)+'</b> · ángulo ≈ <b>'+f(ang)+'°</b></p><p>u×w = <b>('+cross.map(f).join(', ')+')</b>; su norma representa el área del paralelogramo.</p><p>Si el producto escalar es cero, los vectores son ortogonales.</p>'}else if(t==='systems'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),r1=val('rhs1'),r2=val('rhs2'),det=a*d-b*c;let text='';if(Math.abs(det)>1e-9){const x=(r1*d-b*r2)/det,y=(a*r2-r1*c)/det;text='<p>det(A)='+f(det)+' → solución única: <b>x = '+f(x)+' ; y = '+f(y)+'</b>.</p><p>Verificación: '+f(a*x+b*y)+'='+f(r1)+' y '+f(c*x+d*y)+'='+f(r2)+'.</p>'}else{const same=Math.abs(a*r2-c*r1)<1e-9&&Math.abs(b*r2-d*r1)<1e-9;text='<p>det(A)=0 → '+(same?'sistema compatible indeterminado (infinitas soluciones posibles).':'sistema incompatible (las restricciones se contradicen).')+'</p>'}out='<h3>Resolución y clasificación</h3>'+text}else if(t==='determinant'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),e=val('a13'),g=val('a23'),h=val('a31'),i=val('a32'),j=val('a33'),det2=a*d-b*c,det3=a*(g*j-i*g)+0;const det3c=a*(val('a22')*j-i*val('a32'))-b*(val('a21')*j-i*val('a31'))+e*(val('a21')*val('a32')-val('a22')*val('a31'));out='<h3>Determinantes e inversa</h3><p>Para la submatriz 2×2: det₂=ad−bc=<b>'+f(det2)+'</b></p><p>Para la matriz 3×3: det₃ por cofactores = <b>'+f(det3c)+'</b></p>'+(Math.abs(det2)>1e-9?'<p>La inversa 2×2 existe: A⁻¹=1/det₂·[[d,−b], [−c,a]].</p>':'<p>La submatriz 2×2 no tiene inversa porque su determinante es cero.</p>')}else if(t==='decomp'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22');if(Math.abs(a)<1e-9)out='<p>El pivote a₁₁ es cero: intercambia filas antes de factorizar.</p>';else{const l=c/a,u=d-l*b;out='<h3>Factorización LU</h3><p>L = [[1 ; 0],['+f(l)+' ; 1]] · U = [['+f(a)+' ; '+f(b)+'],[0 ; '+f(u)+']]</p><p>Comprobación: L·U reconstruye A.</p>'}}else if(t==='eigen'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),tr=a+d,det=a*d-b*c,disc=tr*tr-4*det;out='<h3>Lectura espectral</h3><p>tr(A)='+f(tr)+' · det(A)='+f(det)+'</p>'+(disc<0?'<p>El discriminante es negativo: los valores propios no son reales.</p>':'<p>λ₁,₂ = ('+f(tr)+' ± √'+f(disc)+')/2 → <b>'+f((tr+Math.sqrt(disc))/2)+' y '+f((tr-Math.sqrt(disc))/2)+'</b></p>')}else if(t==='transform'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),det=a*d-b*c;out='<h3>Transformación</h3><p>det(A)=<b>'+f(det)+'</b>: el área se multiplica por '+f(Math.abs(det))+(det<0?' y cambia la orientación.':'.')+'</p><svg viewBox="0 0 260 150" role="img" aria-label="Esquema de transformación"><path d="M30 120L90 120L90 60Z" fill="#bbf7d0" stroke="#166534" stroke-width="3"/><path d="M150 120L'+(150+a*30)+' '+(120+c*30)+'L'+(150+b*30)+' '+(120+d*30)+'Z" fill="#99f6e4" stroke="#0f766e" stroke-width="3"/></svg>'}else if(t==='equation'){const a=val('eq-a'),b=val('eq-b'),c=val('eq-c'),test=val('ineq');const sol=(c-b)/a;out='<h3>Solución y verificación</h3><p>'+f(a)+'x + '+f(b)+' = '+f(c)+' → x = <b>'+f(sol)+'</b></p><p>El valor de prueba '+f(test)+' '+( -2*test>6?'cumple x < −3.':'se evalúa sustituyendo en la desigualdad.')+'</p>'}else if(t==='functions'){const x=val('fx');out='<h3>Comparación en x='+f(x)+'</h3><p>Polinómica x²−2x+3 = <b>'+f(x*x-2*x+3)+'</b>; exponencial 2ˣ = <b>'+f(2**x)+'</b>; log₂(x) = <b>'+f(x>0?Math.log2(x):NaN)+'</b>.</p><p>El dominio de log₂(x) exige x&gt;0.</p>'}else if(t==='logic'){const p=Boolean(Number($('#lp').value)),q=Boolean(Number($('#lq').value));const v=x=>x?'V':'F',filas=[[true,true],[true,false],[false,true],[false,false]];out='<h3>Tabla de verdad</h3><div class="tabla-caja"><table class="tabla-v corta"><thead><tr><th>p</th><th>q</th><th>¬p</th><th>p∧q</th><th>p∨q</th><th>p→q</th><th>p↔q</th></tr></thead><tbody>'+filas.map(([a,b])=>'<tr'+(a===p&&b===q?' class="elegida"':'')+'>'+[a,b,!a,a&&b,a||b,!a||b,a===b].map(x=>'<td>'+v(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p>Tu fila (resaltada): p='+v(p)+', q='+v(q)+'. Entonces p∧q='+v(p&&q)+', p∨q='+v(p||q)+', p→q='+v(!p||q)+' y p↔q='+v(p===q)+'.</p>'}else if(t==='sets'){const A=new Set($('#set-a').value.split(',').map(s=>s.trim()).filter(Boolean)),B=new Set($('#set-b').value.split(',').map(s=>s.trim()).filter(Boolean));const un=[...new Set([...A,...B])],inter=[...A].filter(x=>B.has(x)),dif=[...A].filter(x=>!B.has(x)),cart=[...A].flatMap(x=>[...B].map(y=>'('+x+','+y+')'));out='<h3>Operaciones</h3><p>A∪B={'+un.join(', ')+'}</p><p>A∩B={'+inter.join(', ')+'} · A−B={'+dif.join(', ')+'}</p><p>A×B tiene '+cart.length+' pares: '+cart.join(' ')+'</p>'}else if(t==='complex'){const r=val('z1r')+val('z2r'),i=val('z1i')+val('z2i');out='<h3>Suma y módulo</h3><p>z₁+z₂ = <b>'+f(r)+' '+(i>=0?'+ ':'− ')+f(Math.abs(i))+'i</b></p><p>Módulo = √('+f(r)+'² + '+f(i)+'²) = <b>'+f(Math.hypot(r,i))+'</b></p>'}else if(t==='series'){const a=val('first'),ratio=val('step'),nT=Math.max(1,Math.round(val('terms')));const ar=a+nT-1*ratio,geo=Math.abs(ratio-1)>1e-9?a*(ratio**nT-1)/(ratio-1):a*nT;out='<h3>Serie acumulada</h3><p>Con a₁='+f(a)+', parámetro='+f(ratio)+' y n='+nT+':</p><p>Aritmética: aₙ='+f(a+(nT-1)*ratio)+' · suma='+f(nT*(2*a+(nT-1)*ratio)/2)+'</p><p>Geométrica: suma='+f(geo)+'</p>'}else if(t==='limits'){const nT=Math.max(1,Math.round(val('terms'))),kind=$('#seq').value;let text=kind==='harmonic'?'1/n = '+f(1/nT)+' y se aproxima a 0.':kind==='power'?'2ⁿ = '+f(2**nT)+' y crece sin límite.':'(−1)ⁿ alterna y no converge.';out='<h3>Observación para n='+nT+'</h3><p>'+text+'</p>'}$('#lab-output').innerHTML=out;$('[data-caja="d2"]').hidden=false}function mat(m){return '<table class="matrix" aria-label="matriz"><tbody>'+m.map(r=>'<tr>'+r.map(v=>'<td>'+f(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}function action(b){const a=b.dataset.accion;if(a==='calcular')calculate();if(b.dataset.retoOp!==undefined)responder(b);if(b.dataset.comprobar)comprobar(b);if(a==='guardar-reflexion'){const t=$('#reflexion').value.trim();retro('reflexion',Boolean(t),t?'Conclusión guardada en este navegador.':'Escribe una conclusión antes de guardar.');if(t)localStorage.setItem('ova-logica-proposicional-tablas-verdad-reflexion',t)}}
const RETOS={
 "d1": {
  "q": "Una regla usa las proposiciones p, q, r y s. ¿Cuántas filas tiene su tabla?",
  "ops": [
   [
    "16",
    "¡Bien! 2⁴ = 2 · 2 · 2 · 2 = 16."
   ],
   [
    "8",
    "8 filas son para 3 proposiciones: con otra más, se duplican."
   ],
   [
    "4",
    "4 es la cantidad de proposiciones, no la de filas."
   ]
  ]
 },
 "d2": {
  "q": "Compara las columnas p∧q y p∨q. ¿En qué se diferencian?",
  "ops": [
   [
    "p∨q es V en tres filas; p∧q, solo en una",
    "¡Bien! A «o» le basta una verdadera; «y» exige las dos."
   ],
   [
    "Son iguales",
    "Mira las filas V, F y F, V."
   ],
   [
    "p∧q es V en más filas",
    "Es al revés: exigir las dos deja menos filas verdaderas."
   ]
  ]
 },
 "d3": {
  "q": "Regla: «Si el sensor detecta humo, suena la alarma». Hoy no hubo humo y la alarma sonó. ¿La regla falló?",
  "ops": [
   [
    "No, porque p es falsa",
    "¡Bien! F → V es V: la regla solo dice qué pasa cuando hay humo."
   ],
   [
    "Sí, porque sonó sin humo",
    "Eso sería una falla de otra regla: «solo suena si hay humo»."
   ],
   [
    "No se puede saber",
    "Sí se puede: p = F y q = V. Busca esa fila."
   ]
  ]
 },
 "m1": [
  {
   "q": "¿Cuál de estos enunciados es una proposición?",
   "ops": [
    [
     "El sensor del puente está encendido",
     "¡Bien! Se puede decir si es verdadero o falso."
    ],
    [
     "Enciende el sensor del puente",
     "Es una orden: no es verdadera ni falsa."
    ],
    [
     "¿Está encendido el sensor?",
     "Es una pregunta."
    ]
   ]
  },
  {
   "q": "¿Cómo se escribe la regla del río Sinú?",
   "ops": [
    [
     "(p ∧ q) → r",
     "¡Bien! Las dos condiciones juntas llevan al aviso."
    ],
    [
     "p ∧ q ∧ r",
     "Falta el «si… entonces»."
    ],
    [
     "(p ∨ q) → r",
     "La regla dice «y»: exige las dos condiciones."
    ]
   ]
  }
 ],
 "m2": [
  {
   "q": "p = V, q = F. ¿Cuánto vale p → q?",
   "r": [
    "f",
    "falso",
    "falsa"
   ],
   "bien": "V → F es la única fila falsa del condicional.",
   "pista": "Se cumple p, pero no q. Escribe V o F."
  },
  {
   "q": "p = F, q = F. ¿Cuánto vale p ↔ q?",
   "r": [
    "v",
    "verdadero",
    "verdadera"
   ],
   "bien": "Las dos valen lo mismo, así que es V.",
   "pista": "Compara si p y q valen lo mismo. Escribe V o F."
  },
  {
   "q": "p = F, q = V. ¿Cuánto vale ¬p ∧ q?",
   "r": [
    "v",
    "verdadero",
    "verdadera"
   ],
   "bien": "¬p es V, y V ∧ V es V.",
   "pista": "Calcula primero ¬p. Escribe V o F."
  },
  {
   "q": "¿Cuántas filas tiene la tabla de (p ∧ q) → r?",
   "r": [
    "8"
   ],
   "bien": "2³ = 8.",
   "pista": "Usa 2ⁿ con n = 3."
  }
 ],
 "m3": [
  {
   "q": "¿En qué fila falla la regla?",
   "ops": [
    [
     "p = V, q = V, r = F",
     "¡Bien! Se cumplieron las dos condiciones y no hubo aviso."
    ],
    [
     "p = V, q = F, r = F",
     "p ∧ q es F: la regla no exige aviso."
    ],
    [
     "p = F, q = F, r = V",
     "p ∧ q es F: el condicional es V."
    ]
   ]
  },
  {
   "q": "El nivel llegó a 6 m, no había señal y no se envió el aviso. ¿La regla se cumplió?",
   "ops": [
    [
     "Sí, porque p ∧ q es falsa",
     "¡Bien! F → F es V. Si preocupa, hay que cambiar la regla, no el programa."
    ],
    [
     "No, porque el nivel superó 5 m",
     "La regla también exige señal."
    ],
    [
     "No, porque no hubo aviso",
     "El aviso es obligatorio solo si p y q son verdaderas."
    ]
   ]
  },
  {
   "q": "Otra app deja entrar con «clave o huella». Ana solo tiene clave. ¿Entra?",
   "ops": [
    [
     "Sí, porque p ∨ q es verdadera",
     "¡Bien! Basta con que una sea verdadera."
    ],
    [
     "No, porque le falta la huella",
     "Eso sería con «y»."
    ],
    [
     "Solo si no tiene clave",
     "La clave ya hace verdadera la disyunción."
    ]
   ]
  }
 ]
};
const FIN={"m1": "¡Misión cumplida! Pasas del lenguaje a los símbolos.", "m2": "¡Misión cumplida! Evalúas cada fila con su conector.", "m3": "¡Misión cumplida! Justificas con la fila que corresponde."};
/* Preguntas de comprobación y misiones: el XP llega solo al responder bien. La primera opción de cada pregunta es la correcta; se mezclan al pintar. */
const pintarOpciones=(clave,p)=>'<div class="reto" role="group" data-reto="'+clave+'"><p class="reto-q">'+p.q+'</p><div class="reto-ops">'+ova.mezclar(p.ops.map((o,i)=>({t:o[0],i}))).map(o=>'<button type="button" class="reto-op" data-reto-op="'+o.i+'">'+o.t+'</button>').join('')+'</div><p class="retro" aria-live="polite"></p></div>';
const pintarNumero=(clave,p)=>'<div class="reto" data-reto="'+clave+'"><p class="reto-q">'+p.q+'</p><input type="text" autocomplete="off" aria-label="Tu respuesta" data-escrita><p class="retro" aria-live="polite"></p></div>';
function pintarRetos(){Object.entries(RETOS).forEach(([id,r])=>{const c=$('[data-caja="'+id+'"]');if(!c)return;if(!Array.isArray(r)){c.innerHTML=pintarOpciones(id,r);return}c.classList.add('mision');c.innerHTML=r.map((p,i)=>(p.r?pintarNumero:pintarOpciones)(id+'|'+i,p)).join('')+(r[0].r?'<div><button type="button" class="btn" data-comprobar="'+id+'">Comprobar</button></div>':'')})}
function decir(caja,ok,texto){const r=$('.retro',caja);r.className='retro '+(ok?'ok':'mal');r.textContent=texto}
function cerrar(id,b){if($$('[data-reto^="'+id+'|"]').every(c=>c.classList.contains('resuelto')))retro(id,true,completarMision(id,id,30,b)?FIN[id]:'¡Correcto! Ya habías completado esta misión.')}
function responder(b){const caja=b.closest('[data-reto]'),[id,i]=caja.dataset.reto.split('|'),p=i===undefined?RETOS[id]:RETOS[id][+i],k=+b.dataset.retoOp,ok=k===0;if(caja.classList.contains('resuelto'))return;$$('.reto-op',caja).forEach(x=>x.classList.remove('mal'));b.classList.add(ok?'ok':'mal');decir(caja,ok,p.ops[k][1]);if(!ok)return;caja.classList.add('resuelto');$$('.reto-op',caja).forEach(x=>{x.disabled=true});if(i===undefined)descubrir(id,b);else cerrar(id,b)}
const limpiar=v=>String(v).trim().toLowerCase().replace(/\s+/g,'').replace(/−/g,'-').replace(/^[a-zλ₀-₉]+=/,'').replace('.',',');
function comprobar(b){const id=b.dataset.comprobar;$$('[data-reto^="'+id+'|"]').forEach(caja=>{const p=RETOS[id][+caja.dataset.reto.split('|')[1]],inp=$('[data-escrita]',caja),ok=p.r.includes(limpiar(inp.value));inp.classList.toggle('ok',ok);inp.classList.toggle('mal',!ok);caja.classList.toggle('resuelto',ok);decir(caja,ok,ok?p.bien:p.pista)});cerrar(id,b)}
const QUIZ = [{"pregunta":"¿Cuál de los siguientes enunciados es una proposición?","opciones":["Montería está en Córdoba","¡Cierra la puerta!","¿Qué hora es?","x+1"],"correcta":0,"bien":"Puede clasificarse como verdadera o falsa; por eso es una proposición.","mal":"Una proposición declara algo con valor de verdad.","objetivo":"o1"},{"pregunta":"La expresión «el usuario tiene cuenta y contraseña válida» usa el conector:","opciones":["Disyunción (∨)","Conjunción (∧)","Negación (¬)","Bicondicional (↔)"],"correcta":1,"bien":"La palabra «y» representa la conjunción.","mal":"Busca el conector que exige que ambas condiciones se cumplan.","objetivo":"o2"},{"pregunta":"Si p es verdadera y q es falsa, ¿cuánto vale p∧q?","opciones":["No es una proposición","Verdadero","Falso","Depende del orden"],"correcta":2,"bien":"La conjunción solo es verdadera cuando p y q son verdaderas.","mal":"En la tabla de ∧, una sola falsedad hace falsa la fila.","objetivo":"o3"},{"pregunta":"¿En qué fila es falso el condicional p→q?","opciones":["p verdadera y q verdadera","p falsa y q verdadera","p falsa y q falsa","p verdadera y q falsa"],"correcta":3,"bien":"Solo falla cuando se promete p y ocurre p, pero q no se cumple.","mal":"Revisa la única fila falsa de la tabla del condicional.","objetivo":"o3"},{"pregunta":"Para dos proposiciones, ¿cuántas filas tiene una tabla de verdad completa?","opciones":["2","4","3","8"],"correcta":1,"bien":"Se calculan 2² combinaciones de valores de verdad.","mal":"Usa 2ⁿ con n=2 proposiciones.","objetivo":"o3"},{"pregunta":"Una regla de acceso «tiene token y rol administrador» se expresa como:","opciones":["¬token","token ∨ administrador","token ∧ administrador","token ↔ administrador"],"correcta":2,"bien":"Ambas condiciones deben cumplirse para permitir el acceso.","mal":"La regla usa «y», no «o».","objetivo":"o4"},{"pregunta":"¿Qué evidencia justifica que una fila de una tabla hace verdadera una regla?","opciones":["Que la expresión tenga muchos símbolos","Que la fila esté coloreada","Que p aparezca antes que q","Los valores de entrada producen el resultado indicado por la columna final"],"correcta":3,"bien":"La columna final se obtiene aplicando el conector a los valores de esa fila.","mal":"Justificar es mostrar cómo los valores generan el resultado.","objetivo":"o5"},{"pregunta":"¿Cuándo es verdadera la bicondicional p↔q?","opciones":["Cuando p y q tienen el mismo valor de verdad","Cuando al menos una es verdadera","Solo cuando ambas son falsas","Nunca"],"correcta":0,"bien":"La bicondicional afirma equivalencia: ambas verdaderas o ambas falsas.","mal":"Compara los valores de p y q en las cuatro filas.","objetivo":"o3"}];pintarRetos();const ctrl=$('#lab-controls');ctrl.innerHTML=controls();$('#reflexion').value=localStorage.getItem('ova-logica-proposicional-tablas-verdad-reflexion')||'';ova.arrancar({animaciones:{portada:s=>registrar(gsap.fromTo($('.pizarra',s),{rotation:-2,opacity:0},{rotation:0,opacity:1,duration:.6}))},alClic:action,quiz:{preguntas:QUIZ,mezclarOpciones: true,mensajes:{alto:'¡Excelente! Puedes explicar el procedimiento.',medio:'Buen avance: revisa los pasos y reintenta.',bajo:'Repasa la representación, el cálculo y la interpretación.'}}});})();