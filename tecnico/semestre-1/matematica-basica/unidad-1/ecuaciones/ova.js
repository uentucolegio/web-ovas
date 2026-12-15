(()=>{'use strict';const ova=OVA.crear({clave:'ova-tecnico-matematica-basica-ecuaciones',xpMax:114,descubrimientos:['d1','d2','d3'],xpDescubrimiento:8,iconoDescubrimientos:'sparkles',textoInsignia:'¡Ruta completada!',colores:['#166534','#22c55e','#fde047','#7dd3fc']});const{$,$$,descubrir,completarMision,retro,registrar}=ova;const num=v=>{const x=Number(String(v??'').trim().replace(',', '.'));return Number.isFinite(x)?x:NaN};const fmt=x=>Number.isFinite(x)?(Math.abs(x)<1e-10?0:Number(x.toFixed(6))).toString().replace('-', '−'):'—';const val=id=>num($('#'+id)?.value);function field(id,label,value){return '<label>'+label+'<input id="'+id+'" type="text" inputmode="decimal" value="'+value+'"></label>'}function controls(){let h='<div class="controls">';if('equation'==='equation')h+=field('eq-a','a',3)+field('eq-b','b',2)+field('eq-c','c',14)+field('ineq','valor de prueba',-4);if('equation'==='functions')h+=field('fx','x',2);if('equation'==='systems')h+=field('a11','a₁₁',1)+field('a12','a₁₂',1)+field('a21','a₂₁',1)+field('a22','a₂₂',-1)+field('rhs1','b₁',10)+field('rhs2','b₂',2);if('equation'==='sets')h+=field('set-a','A (separa con comas)','ana,beto,cata')+field('set-b','B (separa con comas)','beto,dani');if('equation'==='logic')h+='<label>p<select id="lp"><option value="1">Verdadera</option><option value="0">Falsa</option></select></label><label>q<select id="lq"><option value="1">Verdadera</option><option value="0">Falsa</option></label>';if('equation'==='complex')h+=field('z1r','Re(z₁)',2)+field('z1i','Im(z₁)',3)+field('z2r','Re(z₂)',1)+field('z2i','Im(z₂)',-1);if('equation'==='series')h+=field('first','a₁',3)+field('step','d o r',2)+field('terms','n',5);if('equation'==='limits')h+='<label>Sucesión<select id="seq"><option value="harmonic">1/n</option><option value="power">2ⁿ</option><option value="osc">(−1)ⁿ</option><option value="fib">Fibonacci</option></select></label>'+field('terms','n',10);return h+'</div><button class="btn" type="button" data-accion="calcular">Calcular procedimiento</button>'}function calculate(){let out='';const t='equation';if(t==='equation'){const a=val('eq-a'),b=val('eq-b'),c=val('eq-c'),test=val('ineq'),x=(c-b)/a;out='<h3>Solución paso a paso</h3><p>'+fmt(a)+'x + '+fmt(b)+' = '+fmt(c)+' → '+fmt(a)+'x = '+fmt(c-b)+' → <b>x = '+fmt(x)+'</b>.</p><p>Con el valor de prueba '+fmt(test)+', puedes sustituir en la desigualdad de referencia −2x &gt; 6: '+(-2*test>6?'cumple.':'no cumple.')+'</p>'}if(t==='functions'){const x=val('fx');out='<h3>Comparación en x='+fmt(x)+'</h3><p>p(x)=x²−2x+3 = <b>'+fmt(x*x-2*x+3)+'</b></p><p>e(x)=2ˣ = <b>'+fmt(2**x)+'</b></p><p>log₂(x) = <b>'+fmt(x>0?Math.log2(x):NaN)+'</b> (requiere x&gt;0).</p>'}if(t==='systems'){const a=val('a11'),b=val('a12'),c=val('a21'),d=val('a22'),r1=val('rhs1'),r2=val('rhs2'),det=a*d-b*c;if(Math.abs(det)>1e-9){const x=(r1*d-b*r2)/det,y=(a*r2-r1*c)/det;out='<h3>Resolución y verificación</h3><p>det(A)='+fmt(det)+' → <b>x='+fmt(x)+', y='+fmt(y)+'</b>.</p><p>'+fmt(a*x+b*y)+'='+fmt(r1)+' y '+fmt(c*x+d*y)+'='+fmt(r2)+'.</p>'}else{const same=Math.abs(a*r2-c*r1)<1e-9&&Math.abs(b*r2-d*r1)<1e-9;out='<h3>Clasificación</h3><p>det(A)=0 → '+(same?'infinitas soluciones posibles.':'sistema incompatible, sin solución.')+'</p>'}}if(t==='sets'){const A=new Set($('#set-a').value.split(',').map(s=>s.trim()).filter(Boolean)),B=new Set($('#set-b').value.split(',').map(s=>s.trim()).filter(Boolean)),u=[...new Set([...A,...B])],i=[...A].filter(x=>B.has(x)),d=[...A].filter(x=>!B.has(x)),cart=[...A].flatMap(a=>[...B].map(b=>'('+a+','+b+')')),comp=[...B].filter(x=>!A.has(x));out='<h3>Operaciones</h3><p>A∪B={'+u.join(', ')+'}</p><p>A∩B={'+i.join(', ')+'} · A−B={'+d.join(', ')+'}</p><p>Aᶜ dentro de A∪B={'+comp.join(', ')+'}</p><p>A×B tiene '+cart.length+' pares: '+cart.join(' ')+'</p>'}if(t==='logic'){const p=Boolean(Number($('#lp').value)),q=Boolean(Number($('#lq').value));out='<h3>Fila calculada</h3><p>p='+p+' · q='+q+' · ¬p=<b>'+(!p)+'</b> · p∧q=<b>'+(p&&q)+'</b> · p∨q=<b>'+(p||q)+'</b> · p→q=<b>'+(!p||q)+'</b></p>'}if(t==='complex'){const a=val('z1r'),b=val('z1i'),c=val('z2r'),d=val('z2i'),r=a+c,i=b+d,mr=a*c-b*d,mi=a*d+b*c;out='<h3>Operaciones en el plano complejo</h3><p>Suma: <b>'+fmt(r)+' '+(i>=0?'+ ':'− ')+fmt(Math.abs(i))+'i</b></p><p>Producto: <b>'+fmt(mr)+' '+(mi>=0?'+ ':'− ')+fmt(Math.abs(mi))+'i</b></p><p>Conjugado de z₁: <b>'+fmt(a)+' '+(b>=0?'− ':'+ ')+fmt(Math.abs(b))+'i</b> · |z₁|=<b>'+fmt(Math.hypot(a,b))+'</b></p>'}if(t==='series'){const a=val('first'),p=val('step'),n=Math.max(1,Math.round(val('terms'))),an=a+(n-1)*p,sa=n*(a+an)/2,sg=Math.abs(p-1)>1e-9?a*(p**n-1)/(p-1):a*n;out='<h3>Dos lecturas del patrón</h3><p>Aritmética: aₙ='+fmt(an)+' y Sₙ='+fmt(sa)+' con diferencia d='+fmt(p)+'.</p><p>Geométrica: Sₙ='+fmt(sg)+' con razón r='+fmt(p)+'. Para una serie infinita solo converge si |r|&lt;1.</p>'}if(t==='limits'){const n=Math.max(1,Math.round(val('terms'))),k=$('#seq').value;let msg=k==='harmonic'?'aₙ=1/n='+fmt(1/n)+' → 0.':k==='power'?'aₙ=2ⁿ='+fmt(2**n)+' → crece sin límite.':k==='osc'?'aₙ=(−1)ⁿ alterna entre −1 y 1; no converge.':(()=>{let a=1,b=1;for(let j=3;j<=n;j++){const c=a+b;a=b;b=c}return 'Fibonacci: Fₙ='+fmt(n<3?1:b)+'.'})();out='<h3>Observación para n='+n+'</h3><p>'+msg+'</p>'}$('#lab-output').innerHTML=out}function action(b){const a=b.dataset.accion;if(a==='calcular')calculate();if(a==='descubrir'){descubrir(b.dataset.id,b);retro(b.dataset.id,true,'Descubrimiento guardado: relacionaste representación, cálculo e interpretación.')}if(a==='mision'){completarMision(b.dataset.id,b.dataset.id,30,b);retro(b.dataset.id,true,'Misión acreditada: justificaste el procedimiento y la interpretación.')}if(a==='guardar-reflexion'){const text=$('#reflexion').value.trim();retro('reflexion',!!text,text?'Conclusión guardada en este navegador.':'Escribe una conclusión antes de guardar.');if(text)localStorage.setItem('ova-ecuaciones-reflexion',text)}}document.querySelector('#lab-controls').innerHTML=controls();$$('[data-accion]').forEach(b=>b.addEventListener('click',()=>action(b)));ova.arrancar({animaciones:{portada:s=>registrar(gsap.fromTo($('.pizarra',s),{rotation:-2,opacity:0},{rotation:0,opacity:1,duration:.6}))},alClic:action,quiz:{preguntas:[
  {
    "pregunta": "¿Qué ocurre al dividir una desigualdad por un número negativo?",
    "opciones": [
      "Se invierte el signo",
      "Se elimina la variable",
      "No cambia",
      "Se suma uno"
    ],
    "correcta": 0,
    "bien": "Al dividir por un negativo se invierte el sentido.",
    "mal": "Al dividir o multiplicar por un número negativo, el sentido de la desigualdad cambia.",
    "objetivo": "o1"
  },
  {
    "pregunta": "Resuelve 3x+2=14.",
    "opciones": [
      "2",
      "3",
      "4",
      "6"
    ],
    "correcta": 2,
    "bien": "Restar 2 deja 3x=12 y dividir por 3 da x=4.",
    "mal": "Aísla primero el término con x y después divide por su coeficiente.",
    "objetivo": "o3"
  },
  {
    "pregunta": "¿Cuál expresión es una desigualdad lineal?",
    "opciones": [
      "2x+3>7",
      "x²+1=0",
      "2ˣ=8",
      "x/y=4"
    ],
    "correcta": 0,
    "bien": "Usa el signo > y la variable aparece con exponente 1; representa un conjunto de soluciones.",
    "mal": "Busca una expresión con relación de desigualdad y variable de primer grado.",
    "objetivo": "o2"
  },
  {
    "pregunta": "Si −2x>6, entonces:",
    "opciones": [
      "x>−3",
      "x<−3",
      "x=−3",
      "x<3"
    ],
    "correcta": 1,
    "bien": "Al dividir por −2 el signo se invierte.",
    "mal": "Después de dividir entre −2, invierte el signo: 6/−2 = −3.",
    "objetivo": "o1"
  },
  {
    "pregunta": "Un servicio cobra 20 créditos por cada solicitud y permite gastar como máximo 100. ¿Qué condición debe cumplir x, el número de solicitudes?",
    "opciones": [
      "x ≥ 5",
      "x ≤ 5",
      "x = 100",
      "x < 0"
    ],
    "correcta": 1,
    "bien": "20x ≤ 100; al dividir entre 20 se obtiene x ≤ 5.",
    "mal": "Como el gasto máximo es 100, plantea 20x ≤ 100 y conserva que x no puede ser negativo.",
    "objetivo": "o4"
  },
  {
    "pregunta": "Una app admite como máximo 120 solicitudes por hora y cada usuario genera 15. ¿Qué desigualdad modela el máximo de usuarios u?",
    "opciones": [
      "15u ≤ 120",
      "15 + u ≤ 120",
      "120u ≤ 15",
      "u − 15 ≤ 120"
    ],
    "correcta": 0,
    "bien": "Cada usuario aporta 15 solicitudes y el total no puede superar 120.",
    "mal": "Multiplica la cantidad por usuario por u y usa ≤ porque hay un límite máximo.",
    "objetivo": "o4"
  },
  {
    "pregunta": "¿Por qué es valioso verificar una solución antes de usarla en una aplicación digital?",
    "opciones": [
      "Porque confirma que la regla satisface los datos y evita decisiones equivocadas",
      "Porque elimina la necesidad de interpretar unidades",
      "Porque toda ecuación tiene infinitas soluciones",
      "Porque sustituir cambia la ecuación original"
    ],
    "correcta": 0,
    "bien": "La sustitución comprueba el modelo con los datos del caso antes de tomar una decisión.",
    "mal": "Relaciona la verificación con comprobar los datos y evitar una decisión basada en un cálculo incorrecto.",
    "objetivo": "o5"
  },
  {
    "pregunta": "En un programa que controla presupuesto y capacidad, una ecuación o desigualdad permite:",
    "opciones": [
      "Expresar límites y decidir con base en condiciones cuantificables",
      "Reemplazar todos los datos por opiniones",
      "Asegurar que cualquier valor sea válido",
      "Evitar revisar el resultado"
    ],
    "correcta": 0,
    "bien": "El modelo hace explícitas las relaciones y límites que orientan una decisión tecnológica.",
    "mal": "Busca la opción que conecte la representación matemática con un límite verificable del programa.",
    "objetivo": "o5"
  }
],mezclarOpciones:true,mensajes:{alto:'¡Excelente! Explicas el procedimiento y verificas tus decisiones.',medio:'Buen avance: revisa la retroalimentación y vuelve a intentar.',bajo:'Repasa la definición, los pasos y la interpretación antes de reintentar.'}}});})();
