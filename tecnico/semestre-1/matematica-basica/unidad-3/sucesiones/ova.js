(()=>{'use strict';const ova=OVA.crear({clave:'ova-tecnico-matematica-basica-sucesiones',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#166534','#22c55e','#fde047','#7dd3fc']});const{$,$$,descubrir,completarMision,retro,registrar}=ova;const num=v=>{const x=Number(String(v??'').trim().replace(',', '.'));return Number.isFinite(x)?x:NaN};const fmt=x=>Number.isFinite(x)?(Math.abs(x)<1e-10?0:Number(x.toFixed(6))).toString().replace('-', '−'):'—';const val=id=>num($('#'+id)?.value);function field(id,label,value){return '<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'"></label>'}function controls(){let h='<div class="controls">';if('limits'==='equation')h+=field('eq-a','a',3)+field('eq-b','b',2)+field('eq-c','c',14)+field('ineq','valor de prueba',-4);if('limits'==='functions')h+=field('fx','x',2);if('limits'==='systems')h+=field('a11','a₁₁',1)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',-1)+field('rhs1','b₁',10)+field('rhs2','b₂',2);if('limits'==='sets')h+=field('set-a','A (separa con comas)','ana,beto,cata')+field('set-b','B (separa con comas)','beto,dani');if('limits'==='logic')h+='<label>p<select id="lp"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label><label>q<select id="lq"><option value="1">Verdadera</option><option value="0">Falsa</option></label>';if('limits'==='complex')h+=field('z1r','Re(z₁)',2)+field('z1i','Im(z₁)',3)+field('z2r','Re(z₂)',1)+field('z2i','Im(z₂)',-1);if('limits'==='series')h+=field('first','a₁',3)+field('step','d o r',2)+field('terms','n',5);if('limits'==='limits')h+='<label>Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option><option value="fib">Fibonacci</option></select></label>'+field('terms','n',10);return h+'</div><button class="btn" type="button" data-accion="calcular">Calcular procedimiento</button>'}function calculate(){let out='';const t='limits';if(t==='equation'){const a=val('eq-a'),b=val('eq-b'),c=val('eq-c'),test=val('ineq'),x=(c-b)/a;out='<h3>Solución paso a paso</h3><p>'+fmt(a)+'x + '+fmt(b)+' = '+fmt(c)+' → '+fmt(a)+'x = '+fmt(c-b)+' → <b>x = '+fmt(x)+'</b>.</p><p>Con el valor de prueba '+fmt(test)+', puedes sustituir en la desigualdad de referencia −2x &gt; 6: '+(-2*test>6?'cumple.':'no cumple.')+'</p>'}if(t==='functions'){const x=val('fx');out='<h3>Comparación en x='+fmt(x)+'</h3><p>p(x)=x²−2x+3 = <b>'+fmt(x*x-2*x+3)+'</b></p><p>e(x)=2ˣ = <b>'+fmt(2**x)+'</b></p><p>log₂(x) = <b>'+fmt(x>0?Math.log2(x):NaN)+'</b> (requiere x&gt;0).</p>'}if(t==='systems'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),r1=val('rhs1'),r2=val('rhs2'),det=a*d-b*c;if(Math.abs(det)>1e-9){const x=(r1*d-b*r2)/det,y=(a*r2-r1*c)/det;out='<h3>Resolución y verificación</h3><p>det(A)='+fmt(det)+' → <b>x='+fmt(x)+', y='+fmt(y)+'</b>.</p><p>'+fmt(a*x+b*y)+'='+fmt(r1)+' y '+fmt(c*x+d*y)+'='+fmt(r2)+'.</p>'}else{const same=Math.abs(a*r2-c*r1)<1e-9&&Math.abs(b*r2-d*r1)<1e-9;out='<h3>Clasificación</h3><p>det(A)=0 → '+(same?'infinitas soluciones posibles.':'sistema incompatible, sin solución.')+'</p>'}}if(t==='sets'){const A=new Set($('#set-a').value.split(',').map(s=>s.trim()).filter(Boolean)),B=new Set($('#set-b').value.split(',').map(s=>s.trim()).filter(Boolean)),u=[...new Set([...A,...B])],i=[...A].filter(x=>B.has(x)),d=[...A].filter(x=>!B.has(x)),cart=[...A].flatMap(a=>[...B].map(b=>'('+a+','+b+')')),comp=[...B].filter(x=>!A.has(x));out='<h3>Operaciones</h3><p>A∪B={'+u.join(', ')+'}</p><p>A∩B={'+i.join(', ')+'} · A−B={'+d.join(', ')+'}</p><p>Aᶜ dentro de A∪B={'+comp.join(', ')+'}</p><p>A×B tiene '+cart.length+' pares: '+cart.join(' ')+'</p>'}if(t==='logic'){const p=Boolean(Number($('#lp').value)),q=Boolean(Number($('#lq').value));out='<h3>Fila calculada</h3><p>p='+p+' · q='+q+' · ¬p=<b>'+(!p)+'</b> · p∧q=<b>'+(p&&q)+'</b> · p∨q=<b>'+(p||q)+'</b> · p→q=<b>'+(!p||q)+'</b></p>'}if(t==='complex'){const a=val('z1r'),b=val('z1i'),c=val('z2r'),d=val('z2i'),r=a+c,i=b+d,mr=a*c-b*d,mi=a*d+b*c;out='<h3>Operaciones en el plano complejo</h3><p>Suma: <b>'+fmt(r)+' '+(i>=0?'+ ':'− ')+fmt(Math.abs(i))+'i</b></p><p>Producto: <b>'+fmt(mr)+' '+(mi>=0?'+ ':'− ')+fmt(Math.abs(mi))+'i</b></p><p>Conjugado de z₁: <b>'+fmt(a)+' '+(b>=0?'− ':'+ ')+fmt(Math.abs(b))+'i</b> · |z₁|=<b>'+fmt(Math.hypot(a,b))+'</b></p>'}if(t==='series'){const a=val('first'),p=val('step'),n=Math.max(1,Math.round(val('terms'))),an=a+(n-1)*p,sa=n*(a+an)/2,sg=Math.abs(p-1)>1e-9?a*(p**n-1)/(p-1):a*n;out='<h3>Dos lecturas del patrón</h3><p>Aritmética: aₙ='+fmt(an)+' y Sₙ='+fmt(sa)+' con diferencia d='+fmt(p)+'.</p><p>Geométrica: Sₙ='+fmt(sg)+' con razón r='+fmt(p)+'. Para una serie infinita solo converge si |r|&lt;1.</p>'}if(t==='limits'){const n=Math.max(1,Math.round(val('terms'))),k=$('#seq').value;let msg=k==='harmonic'?'aₙ=1/n='+fmt(1/n)+' → 0.':k==='power'?'aₙ=2ⁿ='+fmt(2**n)+' → crece sin límite.':k==='osc'?'aₙ=(−1)ⁿ alterna entre −1 y 1; no converge.':(()=>{let a=1,b=1;for(let j=3;j<=n;j++){const c=a+b;a=b;b=c}return 'Fibonacci: Fₙ='+fmt(n<3?1:b)+'.'})();out='<h3>Observación para n='+n+'</h3><p>'+msg+'</p>'}$('#lab-output').innerHTML=out}function action(b){const a=b.dataset.accion;if(a==='calcular')calculate();if(a==='descubrir'){descubrir(b.dataset.id,b);retro(b.dataset.id,true,'Descubrimiento guardado: relacionaste representación, cálculo e interpretación.')}if(a==='mision'){completarMision(b.dataset.id,b.dataset.id,30,b);retro(b.dataset.id,true,'Misión acreditada: justificaste el procedimiento y la interpretación.')}if(a==='guardar-reflexion'){const text=$('#reflexion').value.trim();retro('reflexion',!!text,text?'Conclusión guardada en este navegador.':'Escribe una conclusión antes de guardar.');if(text)localStorage.setItem('ova-sucesiones-reflexion',text)}}document.querySelector('#lab-controls').innerHTML=controls();$$('[data-accion]').forEach(b=>b.addEventListener('click',()=>action(b)));ova.arrancar({animaciones:{portada:s=>registrar(gsap.fromTo($('.pizarra',s),{rotation:-2,opacity:0},{rotation:0,opacity:1,duration:.6}))},alClic:action,quiz:{preguntas:[
  {
    "pregunta": "El término general depende de:",
    "opciones": [
      "El índice n",
      "Solo del primer término",
      "Una contraseña",
      "El color"
    ],
    "correcta": 0,
    "bien": "La regla asigna una salida a cada índice.",
    "mal": "El índice n identifica la posición y la regla general produce el término correspondiente.",
    "objetivo": "o1"
  },
  {
    "pregunta": "aₙ=1/n cuando n crece:",
    "opciones": [
      "Se aproxima a 0",
      "Crece sin límite",
      "Oscila",
      "Es constante"
    ],
    "correcta": 0,
    "bien": "Los términos se hacen cada vez más pequeños.",
    "mal": "Cuando n aumenta, el denominador crece y el valor 1/n se acerca cada vez más a cero.",
    "objetivo": "o3"
  },
  {
    "pregunta": "(−1)ⁿ:",
    "opciones": [
      "Converge a 1",
      "Oscila y no converge",
      "Siempre es positiva",
      "Es geométrica convergente"
    ],
    "correcta": 1,
    "bien": "Alterna entre −1 y 1.",
    "mal": "Los signos alternan: los términos pares y los impares no se acercan a un único valor.",
    "objetivo": "o3"
  },
  {
    "pregunta": "Una sucesión creciente:",
    "opciones": [
      "Nunca disminuye entre términos consecutivos",
      "Siempre converge",
      "Es finita",
      "Tiene razón 0"
    ],
    "correcta": 0,
    "bien": "Creciente describe la comparación entre términos.",
    "mal": "Creciente solo compara términos consecutivos; no significa necesariamente que la sucesión sea finita o convergente.",
    "objetivo": "o3"
  },
  {
    "pregunta": "Fibonacci comienza 1,1 y:",
    "opciones": [
      "Suma los dos términos anteriores",
      "Multiplica por 2",
      "Resta 1",
      "Usa n²"
    ],
    "correcta": 0,
    "bien": "Cada término nuevo suma los dos anteriores.",
    "mal": "La regla recurrente de Fibonacci suma los dos términos inmediatamente anteriores.",
    "objetivo": "o5"
  },
  {
    "pregunta": "¿Qué distingue a la forma explícita de la recursiva?",
    "opciones": [
      "La explícita entrega aₙ directamente; la recursiva usa términos previos",
      "Ambas siempre requieren calcular todos los términos anteriores",
      "Solo la recursiva usa índices naturales",
      "La explícita no tiene término general"
    ],
    "correcta": 0,
    "bien": "La forma explícita calcula una posición desde n; la recursiva depende de condiciones iniciales y términos previos.",
    "mal": "Compara si la regla necesita conocer términos anteriores o si calcula aₙ directamente.",
    "objetivo": "o2"
  },
  {
    "pregunta": "En la sucesión aritmética 4, 7, 10, …, ¿cuál es el sexto término?",
    "opciones": [
      "16",
      "19",
      "22",
      "24"
    ],
    "correcta": 1,
    "bien": "a₆=4+(6−1)·3=19.",
    "mal": "Identifica a₁=4 y d=3; usa aₙ=a₁+(n−1)d.",
    "objetivo": "o4"
  },
  {
    "pregunta": "En la sucesión geométrica 3, 6, 12, …, ¿cuál es el quinto término?",
    "opciones": [
      "24",
      "36",
      "48",
      "60"
    ],
    "correcta": 2,
    "bien": "a₅=3·2⁴=48 porque la razón es 2.",
    "mal": "La razón multiplica cuatro veces desde a₁ hasta a₅: 3·2·2·2·2.",
    "objetivo": "o4"
  }
],mezclarOpciones:true,mensajes:{alto:'¡Excelente! Explicas el procedimiento y verificas tus decisiones.',medio:'Buen avance: revisa la retroalimentación y vuelve a intentar.',bajo:'Repasa la definición, los pasos y la interpretación antes de reintentar.'}}});})();
