(()=>{'use strict';const ova=OVA.crear({clave:'ova-algebra-lineal-transformaciones-lineales-v2',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#22c55e','#14b8a6','#fde047','#7dd3fc']});const{$,$$,descubrir,completarMision,retro,registrar}=ova;const n=v=>{const x=Number(String(v??'').trim().replace(',','.').replace('−','-')||NaN);return Number.isFinite(x)?x:NaN};const f=x=>{if(!Number.isFinite(x))return '—';return (Math.abs(x)<1e-9?0:Math.round(x*10000)/10000).toString().replace('-', '−').replace('.', ',')};const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function field(id,label,value){return '<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'"></label>'}function controls(){const t='transform';let h='<div class="campos-lab">';if(t==='vector')h+=field('v-x','v₁',3)+field('v-y','v₂',4);else if(t==='matrixOps')h+=field('a11','A₁₁',1)+field('a12','A₁₂',2)+field('a21','A₂₁',3)+field('a22','A₂₂',4)+field('b11','B₁₁',2)+field('b12','B₁₂',0)+field('b21','B₂₁',1)+field('b22','B₂₂',2);else if(t==='systems')h+=field('a11','a₁₁',1)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',-1)+field('rhs1','b₁',2)+field('rhs2','b₂',0);else if(t==='determinant')h+=field('a11','a₁₁',2)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',1)+field('a13','a₁₃',0)+field('a23','a₂₃',1)+field('a31','a₃₁',3)+field('a32','a₃₂',0)+field('a33','a₃₃',2);else if(t==='transform'||t==='decomp'||t==='eigen')h+=field('a11','a₁₁',2)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',1);else if(t==='vector3')h+=field('u1','u₁',1)+field('u2','u₂',0)+field('u3','u₃',0)+field('w1','w₁',0)+field('w2','w₂',1)+field('w3','w₃',0);else if(t==='equation')h+=field('eq-a','a',3)+field('eq-b','b',2)+field('eq-c','c',14)+field('ineq','valor de prueba',-4);else if(t==='functions')h+=field('fx','x',2);else if(t==='logic')h+='<label>p<select id="lp"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label><label>q<select id="lq"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label>';else if(t==='sets')h+=field('set-a','A (separa con comas)','ana,beto,cata')+field('set-b','B (separa con comas)','beto,dani');else if(t==='complex')h+=field('z1r','Re(z₁)',2)+field('z1i','Im(z₁)',3)+field('z2r','Re(z₂)',1)+field('z2i','Im(z₂)',-1);else if(t==='series')h+=field('first','a₁',3)+field('step','d o r',2)+field('terms','n',5);else if(t==='limits')h+='<label>Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option></select></label>'+field('terms','n',20);h+='</div><button class="btn" type="button" data-accion="calcular">Calcular</button>';return h}function val(id){return n($('#'+id)?.value)}function calculate(){const t='transform';let out='';if($$('#lab-controls input').some(i=>!Number.isFinite(n(i.value)))){$('#lab-output').innerHTML='<p>Escribe un número en cada casilla. Puedes usar coma decimal.</p>';return}if(t==='vector'){const x=val('v-x'),y=val('v-y');out='<h3>Resultado</h3><p>v = ('+f(x)+', '+f(y)+') · norma ‖v‖ = <b>'+f(Math.hypot(x,y))+'</b></p><p>Interpretación: longitud del vector en el plano.</p>'}else if(t==='matrixOps'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),e=val('b11'),g=val('b12'),h=val('b21'),i=val('b22');out='<h3>Producto A·B</h3>'+mat([[a*e+b*h,a*g+b*i],[c*e+d*h,c*g+d*i]])+'<p>Cada entrada combina una fila de A con una columna de B; solo es válido si las dimensiones son compatibles.</p>'}else if(t==='vector3'){const u=[val('u1'),val('u2'),val('u3')],w=[val('w1'),val('w2'),val('w3')];const dot=u[0]*w[0]+u[1]*w[1]+u[2]*w[2],nu=Math.hypot(...u),nw=Math.hypot(...w),ang=(nu===0||nw===0)?NaN:Math.acos(Math.min(1,Math.max(-1,dot/(nu*nw))))*180/Math.PI;const cross=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];out='<h3>Lectura geométrica</h3><p>u·w = <b>'+f(dot)+'</b> · ángulo ≈ <b>'+f(ang)+'°</b></p><p>u×w = <b>('+cross.map(f).join(', ')+')</b>; su norma representa el área del paralelogramo.</p><p>Si el producto escalar es cero, los vectores son ortogonales.</p>'}else if(t==='systems'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),r1=val('rhs1'),r2=val('rhs2'),det=a*d-b*c;let text='';if(Math.abs(det)>1e-9){const x=(r1*d-b*r2)/det,y=(a*r2-r1*c)/det;text='<p>det(A)='+f(det)+' → solución única: <b>x = '+f(x)+' ; y = '+f(y)+'</b>.</p><p>Verificación: '+f(a*x+b*y)+'='+f(r1)+' y '+f(c*x+d*y)+'='+f(r2)+'.</p>'}else{const same=Math.abs(a*r2-c*r1)<1e-9&&Math.abs(b*r2-d*r1)<1e-9;text='<p>det(A)=0 → '+(same?'sistema compatible indeterminado (infinitas soluciones posibles).':'sistema incompatible (las restricciones se contradicen).')+'</p>'}out='<h3>Resolución y clasificación</h3>'+text}else if(t==='determinant'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),e=val('a13'),g=val('a23'),h=val('a31'),i=val('a32'),j=val('a33'),det2=a*d-b*c,det3=a*(g*j-i*g)+0;const det3c=a*(val('a22')*j-i*val('a32'))-b*(val('a21')*j-i*val('a31'))+e*(val('a21')*val('a32')-val('a22')*val('a31'));out='<h3>Determinantes e inversa</h3><p>Para la submatriz 2×2: det₂=ad−bc=<b>'+f(det2)+'</b></p><p>Para la matriz 3×3: det₃ por cofactores = <b>'+f(det3c)+'</b></p>'+(Math.abs(det2)>1e-9?'<p>La inversa 2×2 existe: A⁻¹=1/det₂·[[d,−b], [−c,a]].</p>':'<p>La submatriz 2×2 no tiene inversa porque su determinante es cero.</p>')}else if(t==='decomp'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22');if(Math.abs(a)<1e-9)out='<p>El pivote a₁₁ es cero: intercambia filas antes de factorizar.</p>';else{const l=c/a,u=d-l*b;out='<h3>Factorización LU</h3><p>L = [[1 ; 0],['+f(l)+' ; 1]] · U = [['+f(a)+' ; '+f(b)+'],[0 ; '+f(u)+']]</p><p>Comprobación: L·U reconstruye A.</p>'}}else if(t==='eigen'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),tr=a+d,det=a*d-b*c,disc=tr*tr-4*det;out='<h3>Lectura espectral</h3><p>tr(A)='+f(tr)+' · det(A)='+f(det)+'</p>'+(disc<0?'<p>El discriminante es negativo: los valores propios no son reales.</p>':'<p>λ₁,₂ = ('+f(tr)+' ± √'+f(disc)+')/2 → <b>'+f((tr+Math.sqrt(disc))/2)+' y '+f((tr-Math.sqrt(disc))/2)+'</b></p>')}else if(t==='transform'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),det=a*d-b*c;const px=[a,a+b,1],py=[c,c+d,1],m=Math.max(1,...px.map(Math.abs),...py.map(Math.abs)),s=Math.min(60,100/m),P=(x,y)=>(150+x*s).toFixed(1)+' '+(110-y*s).toFixed(1);out='<div class="lab-dibujo"><div><h3>Transformación</h3><p>det(A)=<b>'+f(det)+'</b>: el área se multiplica por '+f(Math.abs(det))+(Math.abs(det)<1e-9?'. La figura queda aplastada y no hay inversa.':det<0?' y cambia la orientación.':'.')+'</p><p>(1 ; 0) va a ('+f(a)+' ; '+f(c)+') y (0 ; 1) va a ('+f(b)+' ; '+f(d)+').</p><p>Verde: triángulo original. Azul: su imagen, a la misma escala.</p></div><svg viewBox="40 0 220 220" style="width:100%;max-width:230px" role="img" aria-label="Triángulo original y su imagen, dibujados a la misma escala"><path d="M45 110H255M150 5V215" stroke="#94a3b8"/><path d="M'+P(0,0)+'L'+P(1,0)+'L'+P(1,1)+'Z" fill="#bbf7d0" stroke="#166534" stroke-width="3"/><path d="M'+P(0,0)+'L'+P(a,c)+'L'+P(a+b,c+d)+'Z" fill="#0ea5e9" fill-opacity=".35" stroke="#0369a1" stroke-width="3"/></svg></div>'}else if(t==='equation'){const a=val('eq-a'),b=val('eq-b'),c=val('eq-c'),test=val('ineq');const sol=(c-b)/a;out='<h3>Solución y verificación</h3><p>'+f(a)+'x + '+f(b)+' = '+f(c)+' → x = <b>'+f(sol)+'</b></p><p>El valor de prueba '+f(test)+' '+( -2*test>6?'cumple x < −3.':'se evalúa sustituyendo en la desigualdad.')+'</p>'}else if(t==='functions'){const x=val('fx');out='<h3>Comparación en x='+f(x)+'</h3><p>Polinómica x²−2x+3 = <b>'+f(x*x-2*x+3)+'</b>; exponencial 2ˣ = <b>'+f(2**x)+'</b>; log₂(x) = <b>'+f(x>0?Math.log2(x):NaN)+'</b>.</p><p>El dominio de log₂(x) exige x&gt;0.</p>'}else if(t==='logic'){const p=Boolean(Number($('#lp').value)),q=Boolean(Number($('#lq').value));out='<h3>Fila de la tabla</h3><p>p='+p+' · q='+q+' · p∧q=<b>'+ (p&&q)+'</b> · p→q=<b>'+(!p||q)+'</b> · p↔q=<b>'+ (p===q)+'</b></p>'}else if(t==='sets'){const A=new Set($('#set-a').value.split(',').map(s=>s.trim()).filter(Boolean)),B=new Set($('#set-b').value.split(',').map(s=>s.trim()).filter(Boolean));const un=[...new Set([...A,...B])],inter=[...A].filter(x=>B.has(x)),dif=[...A].filter(x=>!B.has(x)),cart=[...A].flatMap(x=>[...B].map(y=>'('+x+','+y+')'));out='<h3>Operaciones</h3><p>A∪B={'+un.join(', ')+'}</p><p>A∩B={'+inter.join(', ')+'} · A−B={'+dif.join(', ')+'}</p><p>A×B tiene '+cart.length+' pares: '+cart.join(' ')+'</p>'}else if(t==='complex'){const r=val('z1r')+val('z2r'),i=val('z1i')+val('z2i');out='<h3>Suma y módulo</h3><p>z₁+z₂ = <b>'+f(r)+' '+(i>=0?'+ ':'− ')+f(Math.abs(i))+'i</b></p><p>Módulo = √('+f(r)+'² + '+f(i)+'²) = <b>'+f(Math.hypot(r,i))+'</b></p>'}else if(t==='series'){const a=val('first'),ratio=val('step'),nT=Math.max(1,Math.round(val('terms')));const ar=a+nT-1*ratio,geo=Math.abs(ratio-1)>1e-9?a*(ratio**nT-1)/(ratio-1):a*nT;out='<h3>Serie acumulada</h3><p>Con a₁='+f(a)+', parámetro='+f(ratio)+' y n='+nT+':</p><p>Aritmética: aₙ='+f(a+(nT-1)*ratio)+' · suma='+f(nT*(2*a+(nT-1)*ratio)/2)+'</p><p>Geométrica: suma='+f(geo)+'</p>'}else if(t==='limits'){const nT=Math.max(1,Math.round(val('terms'))),kind=$('#seq').value;let text=kind==='harmonic'?'1/n = '+f(1/nT)+' y se aproxima a 0.':kind==='power'?'2ⁿ = '+f(2**nT)+' y crece sin límite.':'(−1)ⁿ alterna y no converge.';out='<h3>Observación para n='+nT+'</h3><p>'+text+'</p>'}$('#lab-output').innerHTML=out;$('[data-caja="d2"]').hidden=false}function mat(m){return '<table class="matrix" aria-label="matriz"><tbody>'+m.map(r=>'<tr>'+r.map(v=>'<td>'+f(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}function action(b){const a=b.dataset.accion;if(a==='calcular')calculate();if(b.dataset.retoOp!==undefined)responder(b);if(b.dataset.comprobar)comprobar(b);if(a==='guardar-reflexion'){const t=$('#reflexion').value.trim();retro('reflexion',Boolean(t),t?'Conclusión guardada en este navegador.':'Escribe una conclusión antes de guardar.');if(t)localStorage.setItem('ova-transformaciones-lineales-reflexion',t)}}
const RETOS={
 "d1": {
  "q": "Una matriz es [[3,1],[0,2]]. ¿Qué le pasa a un cuadrado de área 1?",
  "ops": [
   [
    "Su imagen tiene área 6",
    "¡Bien! det = 3 · 2 − 1 · 0 = 6."
   ],
   [
    "Su imagen tiene área 5",
    "El determinante multiplica en diagonal y resta: no suma 3 + 2."
   ],
   [
    "Se aplasta",
    "Eso pasa solo si el determinante es 0."
   ]
  ]
 },
 "d2": {
  "q": "Prueba con [[0,1],[1,0]]. ¿Qué indica det = −1?",
  "ops": [
   [
    "El área no cambia, pero la figura se voltea",
    "¡Bien! |−1| = 1 conserva el área y el signo negativo cambia la orientación."
   ],
   [
    "El área se vuelve negativa",
    "Un área nunca es negativa: el factor es |det|."
   ],
   [
    "La figura desaparece",
    "Eso se acerca más a det = 0, que aplasta la figura."
   ]
  ]
 },
 "d3": {
  "q": "Una app agranda el croquis de un lote de Tierralta con A = [[2,0],[0,3]]. El croquis medía 5 cm². ¿Cuánto mide ahora?",
  "ops": [
   [
    "30 cm²",
    "¡Bien! det = 6 y 6 · 5 = 30."
   ],
   [
    "25 cm²",
    "El factor es el determinante: 2 · 3, no 2 + 3."
   ],
   [
    "5 cm²",
    "El área se conserva solo si |det| = 1."
   ]
  ]
 },
 "m1": [
  {
   "q": "¿Cuál es la matriz de T(x, y) = (3x, x + y)?",
   "ops": [
    [
     "[[3,0],[1,1]]",
     "¡Bien! T(1, 0) = (3, 1) y T(0, 1) = (0, 1) son las columnas."
    ],
    [
     "[[3,1],[0,1]]",
     "Pusiste las imágenes como filas: van como columnas."
    ],
    [
     "[[3,1],[1,0]]",
     "Calcula T(0, 1): la primera coordenada es 0."
    ]
   ]
  },
  {
   "q": "¿Cuál de estas transformaciones es lineal?",
   "ops": [
    [
     "T(x, y) = (x − y, 2y)",
     "¡Bien! Cumple aditividad y homogeneidad."
    ],
    [
     "T(x, y) = (x + 3, y)",
     "T(0, 0) = (3, 0): mueve el origen."
    ],
    [
     "T(x, y) = (xy, y)",
     "T(2, 2) = (4, 2), pero 2·T(1, 1) = (2, 2)."
    ]
   ]
  }
 ],
 "m2": [
  {
   "q": "A = [[2,1],[1,3]]. ¿Cuál es la primera coordenada de A(1, 2)?",
   "r": [
    "4",
    "4,0"
   ],
   "bien": "2 · 1 + 1 · 2 = 4.",
   "pista": "Multiplica la primera fila (2, 1) por (1, 2) y suma."
  },
  {
   "q": "¿Cuánto vale el determinante de [[2,1],[1,3]]?",
   "r": [
    "5",
    "5,0"
   ],
   "bien": "2 · 3 − 1 · 1 = 5.",
   "pista": "a·d − b·c, con a = 2, b = 1, c = 1 y d = 3."
  },
  {
   "q": "Croquis de Tierralta: con [[2,0],[0,3]], ¿cuál es la segunda coordenada de la imagen de (2, 1)?",
   "r": [
    "3",
    "3,0"
   ],
   "bien": "0 · 2 + 3 · 1 = 3. La imagen es (4, 3).",
   "pista": "Usa la segunda fila (0, 3)."
  }
 ],
 "m3": [
  {
   "q": "¿Qué hace [[−1,0],[0,−1]]?",
   "ops": [
    [
     "Gira la figura 180°",
     "¡Bien! (x, y) pasa a (−x, −y) y det = 1: es un giro."
    ],
    [
     "La refleja sobre el eje x",
     "En esa reflexión solo cambia el signo de y."
    ],
    [
     "La aplasta",
     "det = (−1)(−1) − 0 = 1, no 0."
    ]
   ]
  },
  {
   "q": "Una app debe poder deshacer la transformación [[2,4],[1,2]]. ¿Se puede?",
   "ops": [
    [
     "No, porque su determinante es 0",
     "¡Bien! 2 · 2 − 4 · 1 = 0: no tiene inversa."
    ],
    [
     "Sí, con la matriz inversa",
     "Calcula primero el determinante."
    ],
    [
     "Sí, aplicándola dos veces",
     "Repetirla no devuelve los puntos aplastados."
    ]
   ]
  },
  {
   "q": "Una letra se inclina con [[1,2],[0,1]]. ¿Qué pasa con su área?",
   "ops": [
    [
     "No cambia",
     "¡Bien! det = 1: el cizallamiento inclina sin cambiar el área."
    ],
    [
     "Se duplica",
     "El 2 inclina la figura. Calcula el determinante."
    ],
    [
     "Se reduce a la mitad",
     "Calcula 1 · 1 − 2 · 0."
    ]
   ]
  }
 ]
};
const FIN={"m1": "¡Misión cumplida! Pasas de la regla a su matriz.", "m2": "¡Misión cumplida! Calculas imágenes y factores de área.", "m3": "¡Misión cumplida! Lees el efecto de una matriz sin graficarla."};
/* Preguntas de comprobación y misiones: el XP llega solo al responder bien. La primera opción de cada pregunta es la correcta; se mezclan al pintar. */
const pintarOpciones=(clave,p)=>'<div class="reto" role="group" data-reto="'+clave+'"><p class="reto-q">'+p.q+'</p><div class="reto-ops">'+ova.mezclar(p.ops.map((o,i)=>({t:o[0],i}))).map(o=>'<button type="button" class="reto-op" data-reto-op="'+o.i+'">'+o.t+'</button>').join('')+'</div><p class="retro" aria-live="polite"></p></div>';
const pintarNumero=(clave,p)=>'<div class="reto" data-reto="'+clave+'"><p class="reto-q">'+p.q+'</p><input type="text" autocomplete="off" aria-label="Tu respuesta" data-escrita><p class="retro" aria-live="polite"></p></div>';
function pintarRetos(){Object.entries(RETOS).forEach(([id,r])=>{const c=$('[data-caja="'+id+'"]');if(!c)return;if(!Array.isArray(r)){c.innerHTML=pintarOpciones(id,r);return}c.classList.add('mision');c.innerHTML=r.map((p,i)=>(p.r?pintarNumero:pintarOpciones)(id+'|'+i,p)).join('')+(r[0].r?'<div><button type="button" class="btn" data-comprobar="'+id+'">Comprobar</button></div>':'')})}
function decir(caja,ok,texto){const r=$('.retro',caja);r.className='retro '+(ok?'ok':'mal');r.textContent=texto}
function cerrar(id,b){if($$('[data-reto^="'+id+'|"]').every(c=>c.classList.contains('resuelto')))retro(id,true,completarMision(id,id,30,b)?FIN[id]:'¡Correcto! Ya habías completado esta misión.')}
function responder(b){const caja=b.closest('[data-reto]'),[id,i]=caja.dataset.reto.split('|'),p=i===undefined?RETOS[id]:RETOS[id][+i],k=+b.dataset.retoOp,ok=k===0;if(caja.classList.contains('resuelto'))return;$$('.reto-op',caja).forEach(x=>x.classList.remove('mal'));b.classList.add(ok?'ok':'mal');decir(caja,ok,p.ops[k][1]);if(!ok)return;caja.classList.add('resuelto');$$('.reto-op',caja).forEach(x=>{x.disabled=true});if(i===undefined)descubrir(id,b);else cerrar(id,b)}
const limpiar=v=>String(v).trim().toLowerCase().replace(/\s+/g,'').replace(/−/g,'-').replace(/^[a-zλ₀-₉]+=/,'').replace('.',',');
function comprobar(b){const id=b.dataset.comprobar;$$('[data-reto^="'+id+'|"]').forEach(caja=>{const p=RETOS[id][+caja.dataset.reto.split('|')[1]],inp=$('[data-escrita]',caja),ok=p.r.includes(limpiar(inp.value));inp.classList.toggle('ok',ok);inp.classList.toggle('mal',!ok);caja.classList.toggle('resuelto',ok);decir(caja,ok,ok?p.bien:p.pista)});cerrar(id,b)}
const QUIZ = [{"pregunta":"¿Qué condición debe cumplir toda transformación lineal T?","opciones":["T(u+v)=T(u)+T(v) y T(cu)=cT(u)","T(u+v)=T(u)T(v)","T(0)=1 siempre","T debe conservar todas las distancias"],"correcta":0,"bien":"Aditividad y homogeneidad son las dos propiedades que definen linealidad.","mal":"Separa la suma de vectores de la multiplicación por escalares.","objetivo":"o1"},{"pregunta":"Las columnas de la matriz estándar de T son:","opciones":["Los valores propios únicamente","Las imágenes de los vectores de la base canónica","Los determinantes de T","Los vectores nulos"],"correcta":1,"bien":"T(e₁), T(e₂), … se colocan como columnas de la matriz asociada.","mal":"Aplica T a cada vector de la base canónica.","objetivo":"o2"},{"pregunta":"Si det(A)=0, entonces la transformación x↦Ax:","opciones":["Es una rotación pura","Conserva siempre el área","No es invertible y aplasta el área a cero","Tiene dos inversas"],"correcta":2,"bien":"El determinante cero indica pérdida de dimensión y falta de inversa.","mal":"El valor absoluto del determinante mide el factor de área.","objetivo":"o4"},{"pregunta":"¿Qué efecto tiene la matriz [[−1,0],[0,1]] sobre una figura?","opciones":["La gira 90°","La duplica de tamaño","La inclina","La refleja sobre el eje y"],"correcta":3,"bien":"Lleva (x, y) a (−x, y): cambia de lado respecto al eje y.","mal":"Aplica la matriz al punto (1, 1) y mira a qué lado queda.","objetivo":"o3"},{"pregunta":"¿Por qué T(x,y)=(x+2,y) no es lineal?","opciones":["Porque conserva la suma","Porque T(0,0)=(2,0)≠(0,0)","Porque tiene dos variables","Porque su determinante siempre es cero"],"correcta":1,"bien":"Una transformación lineal debe enviar el vector cero al vector cero.","mal":"Prueba la condición T(0)=0.","objetivo":"o1"},{"pregunta":"La matriz [[2,0],[0,3]] transforma un cuadrado unitario en:","opciones":["Un segmento de longitud 5","Un cuadrado de área 1","Un rectángulo de área 6","Una figura de área 0"],"correcta":2,"bien":"Escala x por 2 y y por 3; el área se multiplica por |det|=6.","mal":"Calcula el determinante como factor de área.","objetivo":"o3"},{"pregunta":"Una matriz con determinante negativo produce, además del escalamiento de área:","opciones":["Una reducción de dimensión obligatoria","Una matriz nula siempre","Una traslación","Un cambio de orientación"],"correcta":3,"bien":"El signo negativo indica inversión de orientación.","mal":"Distingue magnitud del determinante y su signo.","objetivo":"o4"},{"pregunta":"Para construir la matriz de T(x,y)=(x+2y,3x−y), ¿qué columnas se usan?","opciones":["T(1,0)=(1,3) y T(0,1)=(2,−1)","(1,0) y (0,1) sin aplicar T","(2,3) y (−1,1)","Solo T(1,1)"],"correcta":0,"bien":"Las imágenes de la base canónica son las columnas: [[1,2],[3,−1]].","mal":"Calcula T en cada vector de la base antes de formar la matriz.","objetivo":"o2"}];pintarRetos();const ctrl=$('#lab-controls');ctrl.innerHTML=controls();$('#reflexion').value=localStorage.getItem('ova-transformaciones-lineales-reflexion')||'';ova.arrancar({animaciones:{portada:s=>registrar(gsap.fromTo($('.pizarra',s),{rotation:-2,opacity:0},{rotation:0,opacity:1,duration:.6}))},alClic:action,quiz:{preguntas:QUIZ,mezclarOpciones: true,mensajes:{alto:'¡Excelente! Puedes explicar el procedimiento.',medio:'Buen avance: revisa los pasos y reintenta.',bajo:'Repasa la representación, el cálculo y la interpretación.'}}});})();