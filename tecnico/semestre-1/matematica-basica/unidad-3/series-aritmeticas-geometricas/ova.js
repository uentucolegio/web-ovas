(()=>{'use strict';const ova=OVA.crear({clave:'ova-tecnico-matematica-basica-series-aritmeticas-geometricas',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#166534','#22c55e','#fde047','#7dd3fc']});const{$,$$,descubrir,completarMision,retro,registrar}=ova;const num=v=>{const x=Number(String(v??'').trim().replace(',', '.'));return Number.isFinite(x)?x:NaN};const fmt=x=>Number.isFinite(x)?(Math.abs(x)<1e-10?0:Number(x.toFixed(6))).toString().replace('-', '−'):'—';const val=id=>num($('#'+id)?.value);function field(id,label,value){return '<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'"></label>'}function controls(){let h='<div class="controls">';if('series'==='equation')h+=field('eq-a','a',3)+field('eq-b','b',2)+field('eq-c','c',14)+field('ineq','valor de prueba',-4);if('series'==='functions')h+=field('fx','x',2);if('series'==='systems')h+=field('a11','a₁₁',1)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',-1)+field('rhs1','b₁',10)+field('rhs2','b₂',2);if('series'==='sets')h+=field('set-a','A (separa con comas)','ana,beto,cata')+field('set-b','B (separa con comas)','beto,dani');if('series'==='logic')h+='<label>p<select id="lp"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label><label>q<select id="lq"><option value="1">Verdadera</option><option value="0">Falsa</option></label>';if('series'==='complex')h+=field('z1r','Re(z₁)',2)+field('z1i','Im(z₁)',3)+field('z2r','Re(z₂)',1)+field('z2i','Im(z₂)',-1);if('series'==='series')h+=field('first','a₁',3)+field('step','d o r',2)+field('terms','n',5);if('series'==='limits')h+='<label>Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option><option value="fib">Fibonacci</option></select></label>'+field('terms','n',10);return h+'</div><button class="btn" type="button" data-accion="calcular">Calcular procedimiento</button>'}function calculate(){let out='';const t='series';if(t==='equation'){const a=val('eq-a'),b=val('eq-b'),c=val('eq-c'),test=val('ineq'),x=(c-b)/a;out='<h3>Solución paso a paso</h3><p>'+fmt(a)+'x + '+fmt(b)+' = '+fmt(c)+' → '+fmt(a)+'x = '+fmt(c-b)+' → <b>x = '+fmt(x)+'</b>.</p><p>Con el valor de prueba '+fmt(test)+', puedes sustituir en la desigualdad de referencia −2x &gt; 6: '+(-2*test>6?'cumple.':'no cumple.')+'</p>'}if(t==='functions'){const x=val('fx');out='<h3>Comparación en x='+fmt(x)+'</h3><p>p(x)=x²−2x+3 = <b>'+fmt(x*x-2*x+3)+'</b></p><p>e(x)=2ˣ = <b>'+fmt(2**x)+'</b></p><p>log₂(x) = <b>'+fmt(x>0?Math.log2(x):NaN)+'</b> (requiere x&gt;0).</p>'}if(t==='systems'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),r1=val('rhs1'),r2=val('rhs2'),det=a*d-b*c;if(Math.abs(det)>1e-9){const x=(r1*d-b*r2)/det,y=(a*r2-r1*c)/det;out='<h3>Resolución y verificación</h3><p>det(A)='+fmt(det)+' → <b>x='+fmt(x)+', y='+fmt(y)+'</b>.</p><p>'+fmt(a*x+b*y)+'='+fmt(r1)+' y '+fmt(c*x+d*y)+'='+fmt(r2)+'.</p>'}else{const same=Math.abs(a*r2-c*r1)<1e-9&&Math.abs(b*r2-d*r1)<1e-9;out='<h3>Clasificación</h3><p>det(A)=0 → '+(same?'infinitas soluciones posibles.':'sistema incompatible, sin solución.')+'</p>'}}if(t==='sets'){const A=new Set($('#set-a').value.split(',').map(s=>s.trim()).filter(Boolean)),B=new Set($('#set-b').value.split(',').map(s=>s.trim()).filter(Boolean)),u=[...new Set([...A,...B])],i=[...A].filter(x=>B.has(x)),d=[...A].filter(x=>!B.has(x)),cart=[...A].flatMap(a=>[...B].map(b=>'('+a+','+b+')')),comp=[...B].filter(x=>!A.has(x));out='<h3>Operaciones</h3><p>A∪B={'+u.join(', ')+'}</p><p>A∩B={'+i.join(', ')+'} · A−B={'+d.join(', ')+'}</p><p>Aᶜ dentro de A∪B={'+comp.join(', ')+'}</p><p>A×B tiene '+cart.length+' pares: '+cart.join(' ')+'</p>'}if(t==='logic'){const p=Boolean(Number($('#lp').value)),q=Boolean(Number($('#lq').value));out='<h3>Fila calculada</h3><p>p='+p+' · q='+q+' · ¬p=<b>'+(!p)+'</b> · p∧q=<b>'+(p&&q)+'</b> · p∨q=<b>'+(p||q)+'</b> · p→q=<b>'+(!p||q)+'</b></p>'}if(t==='complex'){const a=val('z1r'),b=val('z1i'),c=val('z2r'),d=val('z2i'),r=a+c,i=b+d,mr=a*c-b*d,mi=a*d+b*c;out='<h3>Operaciones en el plano complejo</h3><p>Suma: <b>'+fmt(r)+' '+(i>=0?'+ ':'− ')+fmt(Math.abs(i))+'i</b></p><p>Producto: <b>'+fmt(mr)+' '+(mi>=0?'+ ':'− ')+fmt(Math.abs(mi))+'i</b></p><p>Conjugado de z₁: <b>'+fmt(a)+' '+(b>=0?'− ':'+ ')+fmt(Math.abs(b))+'i</b> · |z₁|=<b>'+fmt(Math.hypot(a,b))+'</b></p>'}if(t==='series'){const a=val('first'),p=val('step'),n=Math.max(1,Math.round(val('terms'))),an=a+(n-1)*p,sa=n*(a+an)/2,sg=Math.abs(p-1)>1e-9?a*(p**n-1)/(p-1):a*n;out='<h3>Dos lecturas del patrón</h3><p>Aritmética: aₙ='+fmt(an)+' y Sₙ='+fmt(sa)+' con diferencia d='+fmt(p)+'.</p><p>Geométrica: Sₙ='+fmt(sg)+' con razón r='+fmt(p)+'. Para una serie infinita solo converge si |r|&lt;1.</p>'}if(t==='limits'){const n=Math.max(1,Math.round(val('terms'))),k=$('#seq').value;let msg=k==='harmonic'?'aₙ=1/n='+fmt(1/n)+' → 0.':k==='power'?'aₙ=2ⁿ='+fmt(2**n)+' → crece sin límite.':k==='osc'?'aₙ=(−1)ⁿ alterna entre −1 y 1; no converge.':(()=>{let a=1,b=1;for(let j=3;j<=n;j++){const c=a+b;a=b;b=c}return 'Fibonacci: Fₙ='+fmt(n<3?1:b)+'.'})();out='<h3>Observación para n='+n+'</h3><p>'+msg+'</p>'}$('#lab-output').innerHTML=out}function action(b){const a=b.dataset.accion;if(a==='calcular')calculate();if(a==='descubrir'){descubrir(b.dataset.id,b);retro(b.dataset.id,true,'Descubrimiento guardado: relacionaste representación, cálculo e interpretación.')}if(a==='mision'){completarMision(b.dataset.id,b.dataset.id,30,b);retro(b.dataset.id,true,'Misión acreditada: justificaste el procedimiento y la interpretación.')}if(a==='guardar-reflexion'){const text=$('#reflexion').value.trim();retro('reflexion',!!text,text?'Conclusión guardada en este navegador.':'Escribe una conclusión antes de guardar.');if(text)localStorage.setItem('ova-series-aritmeticas-geometricas-reflexion',text)}}document.querySelector('#lab-controls').innerHTML=controls();$$('[data-accion]').forEach(b=>b.addEventListener('click',()=>action(b)));ova.arrancar({animaciones:{portada:s=>registrar(gsap.fromTo($('.pizarra',s),{rotation:-2,opacity:0},{rotation:0,opacity:1,duration:.6}))},alClic:action,quiz:{preguntas:[
  {
    "pregunta": "Una serie aritmética tiene:",
    "opciones": [
      "Diferencia común",
      "Razón variable",
      "Solo un término",
      "Términos sin orden"
    ],
    "correcta": 0,
    "bien": "Cada término suma la misma diferencia.",
    "mal": "Busca una diferencia constante entre términos consecutivos; una razón constante corresponde a una geométrica.",
    "objetivo": "o1"
  },
  {
    "pregunta": "Sₙ aritmética se calcula con:",
    "opciones": [
      "n(a₁+aₙ)/2",
      "a₁rⁿ",
      "a₁/(1−r) siempre",
      "n²"
    ],
    "correcta": 0,
    "bien": "Promedia primer y último término y multiplica por n.",
    "mal": "La fórmula aritmética usa n, el primer término y el último; no usa una razón multiplicativa.",
    "objetivo": "o2"
  },
  {
    "pregunta": "Una geométrica tiene:",
    "opciones": [
      "Razón común",
      "Diferencia cero siempre",
      "Solo enteros",
      "Un límite obligatorio"
    ],
    "correcta": 0,
    "bien": "Cada término se obtiene multiplicando por r.",
    "mal": "En una geométrica cada término se obtiene multiplicando el anterior por la misma razón r.",
    "objetivo": "o3"
  },
  {
    "pregunta": "La suma geométrica infinita requiere:",
    "opciones": [
      "|r|<1",
      "r>2",
      "n=0",
      "a₁=0 siempre"
    ],
    "correcta": 0,
    "bien": "Solo converge cuando la razón está entre −1 y 1.",
    "mal": "La convergencia infinita exige que la razón esté estrictamente entre −1 y 1.",
    "objetivo": "o3"
  },
  {
    "pregunta": "Un micrositio recibe 120, 170, 220 y 270 visitas en 4 sprints. ¿Cuántas visitas acumula?",
    "opciones": [
      "390 visitas",
      "1 560 visitas",
      "780 visitas",
      "540 visitas"
    ],
    "correcta": 2,
    "bien": "S₄=4(120+270)/2=780 visitas.",
    "mal": "Usa la suma aritmética: 4(120+270)/2, no solo la diferencia entre visitas.",
    "objetivo": "o4"
  },
  {
    "pregunta": "Si a₁=5, d=3 y n=6, ¿cuál es la suma de los seis primeros términos de la serie aritmética?",
    "opciones": [
      "75",
      "48",
      "33",
      "90"
    ],
    "correcta": 0,
    "bien": "a₆=20 y S₆=6(5+20)/2=75.",
    "mal": "Calcula primero a₆=5+5·3=20 y luego aplica S₆=6(5+20)/2.",
    "objetivo": "o2"
  },
  {
    "pregunta": "Un render duplica sus componentes en cada ciclo: 1, 2, 4, 8. ¿Qué representa la razón 2?",
    "opciones": [
      "El factor por el que se multiplica la cantidad en cada ciclo",
      "El total acumulado después de cuatro ciclos",
      "La diferencia fija entre ciclos",
      "El número de ciclos ejecutados"
    ],
    "correcta": 0,
    "bien": "Cada ciclo multiplica por 2 el número de componentes.",
    "mal": "Compara términos consecutivos: 2/1=4/2=8/4=2; es una razón multiplicativa.",
    "objetivo": "o4"
  },
  {
    "pregunta": "Para estimar tráfico acumulado en una landing, una serie es útil porque:",
    "opciones": [
      "Suma las visitas de varios periodos y permite planear recursos",
      "Convierte todas las visitas en una sola visita",
      "Elimina la necesidad de observar el crecimiento",
      "Solo funciona cuando no hay datos"
    ],
    "correcta": 0,
    "bien": "La suma acumulada ayuda a dimensionar almacenamiento, capacidad o atención.",
    "mal": "Relaciona la serie con sumar los datos de varios periodos para tomar una decisión de recursos.",
    "objetivo": "o4"
  }
],mezclarOpciones:true,mensajes:{alto:'¡Excelente! Explicas el procedimiento y verificas tus decisiones.',medio:'Buen avance: revisa la retroalimentación y vuelve a intentar.',bajo:'Repasa la definición, los pasos y la interpretación antes de reintentar.'}}});})();
