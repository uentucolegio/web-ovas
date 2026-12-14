(() => {
'use strict';
const ova = OVA.crear({
  clave: 'ova-medidas-lupa-v1', xpMax: 220,
  descubrimientos: ['d1','d2','d3','d4','d5','d6'],
  colores: ['#fde047','#7dd3fc','#86efac','#f9a8d4']
});
const { $, $$, I, descubrir, completarMision, MOVIL, MOVIMIENTO } = ova;
const num = id => Number($('#'+id).value);
const fmt = n => n.toLocaleString('es-CO',{useGrouping:false,maximumFractionDigits:2});
const hojas = $$('.slides section').filter(s=>!s.querySelector('section'));
const boton = (s,attr='') => '<button type="button" class="op" '+attr+'>'+s+'</button>';
function ir(n){
 const s=hojas[n-1];
 if(MOVIL) s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else {
   const grupo=s.closest('.slides > section');
   Reveal.slide($$('.slides > section').indexOf(grupo),grupo===s?0:[...grupo.children].indexOf(s));
 }
 s.tabIndex=-1;
 s.focus({preventScroll:true});
}
const el=id=>document.getElementById(id), put=(id,s)=>el(id).innerHTML=s;
const act=(id,f)=>el(id).onclick=f, val=id=>el(id).value;
// Las respuestas de cálculo se comparan redondeadas a centésimas.
// Se trabaja con dígitos decimales para evitar errores binarios en el límite.
function matchesAnswer(id,expected){
 const raw=val(id).trim().replace(',','.');
 if(!/^[+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(raw))return false;
 const [whole,fraction='']=raw.split('.');
 if(['minute','seconds','a3'].includes(id))return Number(whole)===expected&&!/[1-9]/.test(fraction);
 const digits=fraction.padEnd(3,'0');
 return Number(whole)*100+Number(digits.slice(0,2))+(digits[2]>='5'?1:0)===Math.round(expected*100);
}
const sum=a=>a.reduce((s,x)=>s+x,0), sorted=a=>a.slice().sort((x,y)=>x-y);
const list=a=>a.map(fmt).join(' · ');
function stats(a){
 const b=sorted(a), n=a.length, lo=b[0], hi=b[n-1], total=Math.round(sum(a)*100)/100;
 const mu=lo===hi?lo:total/n, med=(b[Math.floor((n-1)/2)]+b[Math.floor(n/2)])/2;
 const freq=new Map();
 for(const x of a)freq.set(x,(freq.get(x)||0)+1);
 const max=Math.max(...freq.values());
 const modes=[...freq.keys()].filter(x=>freq.get(x)===max);
 const mode=modes.length===freq.size&&freq.size>1?'Amodal (sin moda)':list(modes);
 const squares=a.map(x=>(x-mu)**2), ss=sum(squares), variance=ss/n;
 return {n,b,lo,hi,total,mu,med,mode,squares,ss,variance,sd:Math.sqrt(variance),range:hi-lo,freq};
}
const A=[14,15,16,17,18], B=[10,13,16,19,22], Y=[2,4,6,3,5];
const yellow='#ffdf65', mint='#81f2d4', pink='#ffafcb';
function svg(body,h=150){return '<svg aria-hidden="true" viewBox="0 0 480 '+h+'">'+body+'</svg>'}
function label(x,y,t,c='white'){return '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="20">'+t+'</text>'}
function dots(a,l=Math.min(...a),r=Math.max(...a),over=[]){
 const X=x=>r===l?240:66+348*(x-l)/(r-l);
 let s='<path stroke="white" d="M66 117H414"/>';
 const ticks=[...new Set([l,...a,...over,r])].sort((x,y)=>x-y);
 let prev=-100;
 ticks.forEach(x=>{if(x===r||(X(x)-prev>112&&X(r)-X(x)>112)){s+=label(X(x),141,fmt(x));prev=X(x)}});
 const stacks={};
 [a,over].forEach((arr,k)=>arr.forEach(x=>{
 const i=stacks[x]||0; stacks[x]=i+1;
 const count=a.concat(over).filter(v=>v===x).length;
 const step=Math.min(20,98/count);
 s+='<circle cx="'+X(x)+'" cy="'+(116-step*(i+.5))+'" r="'+step*.45+'" fill="'+(k?pink:mint)+'"/>';
 }));
 return svg(s);
}
function chips(a){return a.map(x=>'<span class="chip">'+x+'</span>').join('')}
function options(id,arr,fn){
 put(id,arr.map((x,i)=>boton(x,'data-k="'+i+'"')).join(''));
 el(id).onclick=e=>{const b=e.target.closest('button');if(b)fn(+b.dataset.k,b)};
}
function range(id,f){
 const sync=()=>{el(id+'v').textContent=val(id);f(num(id))};
 el(id).oninput=sync;sync();
}
const attempts={};
const clues={
 d1:'Prueba 4 de separación. El total continúa en 15 y cambia la distancia.',
 d2:'Desde la caja C pasa tres a la A y uno a la B. En el otro ejemplo divide 18 por 3.',
 d4:'Pulsa «Cambiar 8 por 6». Dos valores comparten la frecuencia máxima.',
 d5:'En Otra cosecha compara 2,53 con 3,58. Menor σ implica mayor regularidad.',
 d6:'Los cuatro primeros suman 62. Resta 62 de 85 y observa el tercer puesto.',
 sq:'Los cuadrados son 4, 0, 4, 1 y 1. Súmalos antes de dividir.',
 m1:'Ordena 14, 14, 14, 15, 15, 16, 17. Distingue el cuarto puesto del más repetido.',
 m2:'Los centrales son 15 y 16. La parte decimal de su media equivale a 0,5 × 60 s.',
 m4:'A tiene menor σ. Ambas promedian 16 min. Limita la conclusión a cinco viajes y explica la diferencia.'
};
function hint(id,first,next=clues[id]){
 attempts[id]=(attempts[id]||0)+1;
 return attempts[id]===1||!next?'Lía · Pista 1 · '+first:'Lía · Pista 2 · '+next;
}
function helpTask(index,detail){
 return hint('task'+index,['Cuenta todos los datos, incluidos los repetidos.','Haz una marca por cada aparición.','Hay dos lugares centrales.','Identifica ambos extremos.','Compara las magnitudes en la misma unidad.'][index],detail);
}
function positions(n,values,selection){
 const middle=(n-1)/2;
 return '<div class="positions">'+Array.from({length:n},(_,i)=>{
 const active=selection?selection.has(i):values.length===n&&i===middle;
 return '<span class="'+(active?'marked':'')+'"><small>P'+(i+1)+'</small>'+(values[i]??(active?'✓':'·'))+'</span>';
 }).join('')+'</div><small>'+(selection?'P = posición en la lista ordenada':'Orden ascendente · '+values.length+' de '+n)+'</small>';
}

const discSlides=[4,6,8,9,11,15];
function progress(){
 put('discoveries',discSlides.map((n,i)=>boton((ova.estado.descubrimientos['d'+(i+1)]?'✓ ':'')+['Variación','Reparto','Centro','Frecuencia','Cosecha','Extremo'][i],'data-go="'+n+'"')).join(''));
 put('progressLab',Object.keys(ova.estado.insignias).length+' de 5 insignias · '+ova.estado.xp+' XP acumulados');
}
function judge(id,ok,yes,no,b){
 if(ok){
 if(id.startsWith('d'))descubrir(id,b);
 if(id.startsWith('m'))completarMision(id,id,40,b);
 progress();
 }
 put('fb'+id,ok?'✓ Lía · '+yes:hint(id,no));
 if(ok)attempts[id]=0;
}
function ask(id,arr,test,yes,no){
 options(id,arr,(i,b)=>judge(id,test(i),yes,no,b));
}
put('rutas','A · '+list(A)+dots(A,10,22)+'B · '+list(B)+dots(B,10,22));
const guesses=['Ruta A','Ruta B','Iguales','Faltan cálculos'];
function hypothesis(g){
 put('guessFB',g?'Tu hipótesis · '+g:'');
 put('hyp','Hipótesis inicial · '+(g||'sin registrar'));
}
try{hypothesis(guesses[localStorage.getItem('lupa3-pred')])}catch{hypothesis()}
options('guess',guesses,i=>{hypothesis(guesses[i]);try{localStorage.setItem('lupa3-pred',i)}catch{}});
range('spread',x=>{const a=[5-x,5,5+x];put('center',list(a)+dots(a,0,10)+'Media = '+sum(a)+'/3 = 5 kg');put('fbd1','')});
ask('d1',['El centro','La dispersión'],i=>num('spread')===4&&i===1,'Lía confirma que la suma sigue en 15 y la separación aumenta.','Llega a 1, 5 y 9. Compara la media con el inicio.');
let masses=[2,4,9];
range('pivot',p=>{
 const delta=sum(masses)-p*masses.length;
 const theta=Math.atan(delta/135)*180/Math.PI;
 let beam='<path stroke="'+mint+'" stroke-width="6" d="M40 121H440"/>';
 for(let i=0;i<=10;i++)beam+=label(40+i*40,111,i);
 masses.forEach(x=>beam+='<circle cx="'+(40+40*x)+'" cy="73" r="14" fill="'+yellow+'"/>');
 const x=40+40*p;
 put('beam',list(masses)+svg('<path fill="'+pink+'" d="M'+x+' 124l-20 36h40Z"/><g transform="rotate('+theta+' '+x+' 121)">'+beam+'</g>',265));
 put('torque',masses.map(x=>'('+x+' − '+p+')').join(' + ')+' = '+delta+'<p>'+(delta===0?'¡Equilibrio! Media = '+p:delta>0?'Mueve el apoyo a la derecha.':'Mueve el apoyo a la izquierda.')+'</p>');
});
act('mass',()=>{masses=masses.length===3?[2,4,9,5]:[2,4,9];el('pivot').oninput()});
let boxes=[2,4,9], from=-1;
function crates(){
 options('boxes',boxes.map((x,i)=>'ABC'[i]+' · '+x+'<div class="mango">'+('<i></i>').repeat(x)+'</div>'),i=>{
 if(from<0){if(boxes[i])from=i}
 else{boxes[from]--;boxes[i]++;from=-1}
 crates();el('boxes').children[i].focus({preventScroll:true});
 });
 if(from>=0)el('boxes').children[from].setAttribute('aria-pressed','true');
 put('boxFB',from>=0?'Origen '+ 'ABC'[from]+' · elige destino':boxes.every(x=>x===5)?'¡Reparto equitativo!':'Total · '+sum(boxes));
 put('fbd2','');
}
crates();act('resetBox',()=>{boxes=[2,4,9];from=-1;crates()});
act('checkd2',e=>judge('d2',boxes.every(x=>x===5)&&matchesAnswer('avg',6),'18 / 3 = 6. Conservaste todos los mangos.','Iguala las cajas y divide la nueva suma por tres.',e.currentTarget));
function ordering(){
 let left=[7,3,5,9,4], taken=[];
 put('oddLine',positions(5,[]));put('sorted','');put('odd','');
 options('order',left,(i,b)=>{
 if(+b.textContent!==Math.min(...left)){put('odd',hint('order','Busca el menor valor que queda.', 'El siguiente es '+Math.min(...left)+' min.'));return}
 b.disabled=true;taken.push(+b.textContent);left[i]=Infinity;
 put('oddLine',positions(5,taken));
 put('odd',taken.length===5?'3, 4 | 5 | 7, 9 · La mediana es 5 minutos.':'Sigue con el menor disponible.');
 });
}
ordering();act('restart',ordering);
let middle, selected, done=new Set();
function pickCenter(a){
 const even=a.length===4;
 $('.hoja8 h2').textContent=even?'Mediana · Cuatro datos, dos posiciones centrales':'Mediana · Cinco datos, una posición central';
 $('.hoja8 .lead').textContent=even?'Ejercicio · Selecciona las fichas de las posiciones 2 y 3 en la pizarra. Promedia sus valores.':'Ejercicio · Selecciona la ficha de la posición 3 en la pizarra. Escribe su valor sin promediar.';
 el('four').setAttribute('aria-pressed',even);
 el('five').setAttribute('aria-pressed',!even);
 put('medianDemo',even?'<b>2 · 4 · 6 · 9</b><p>N = 4. Los lugares N/2 y N/2 + 1 son 2 y 3. Sus valores son 4 y 6.</p>Mediana = (4 + 6) / 2 = 5.':'<b>2 · 4 · 6 · 9 · 12</b><p>N = 5. La posición central es (N + 1) / 2 = 3.</p>Mediana = 6, el tercer valor.');
 attempts.pair=attempts.med=0;
 middle=a;selected=new Set();put('evenLine',positions(a.length,[],selected));el('med').value='';put('fbd3','');
 options('middle',a,(i,b)=>{if(selected.has(i))selected.delete(i);else selected.add(i);b.setAttribute('aria-pressed',selected.has(i));put('evenLine',positions(a.length,[],selected));put('fbd3','')});
 [...el('middle').children].forEach((b,i)=>{
 b.setAttribute('aria-pressed','false');
 b.setAttribute('aria-label','Posición '+(i+1)+', valor '+a[i]);
 });
}
act('four',()=>pickCenter([3,5,8,10]));act('five',()=>pickCenter([3,5,8,10,11]));el('four').click();
act('checkd3',e=>{
 const even=middle.length===4;
 if(!(selected.has(2)&&selected.size===(even?2:1)&&(!even||selected.has(1))))return put('fbd3',hint('pair','Deja igual número de fichas a cada lado.',even?'Selecciona los puestos 2 y 3.':'Selecciona el puesto 3.'));
 if(!matchesAnswer('med',stats(middle).med))return put('fbd3',hint('med','Revisa el valor de las fichas elegidas.',even?'Calcula (5 + 8) / 2.':'El tercer valor es 8.'));
 done.add(middle.length);
 put('solved',[...done].join(' y ')+' datos ✓');
 put('fbd3',(even?'(5 + 8) / 2 = 6,5.':'El tercer dato es 8.')+' Resuelve el otro caso.');
 if(done.size===2)judge('d3',true,even?'Dos casos resueltos. (5 + 8) / 2 = 6,5.':'Dos casos resueltos. El tercer valor es 8.','',e.currentTarget);
});
let series,base;
function modes(a,focus){
 if(a){series=a;base=a.length}
 const keys=[...new Set(series)], counts=keys.map(x=>series.filter(v=>v===x).length), max=Math.max(...counts);
 put('bars','<div id="towers"></div>'+(counts.every(c=>c===max)?'Amodal (sin moda)':'Moda · '+keys.filter((x,i)=>counts[i]===max).join(' y ')));
 options('towers',keys.map((x,i)=>counts[i]+'<span style="height:'+(120*counts[i]/max)+'px"></span>'+x),i=>{if(series.length<30){series.push(keys[i]);modes(null,i)}});
 [...el('towers').children].forEach((b,i)=>b.setAttribute('aria-label','Añadir '+keys[i]+', frecuencia actual '+counts[i]));
 if(focus!=null)el('towers').children[focus].focus({preventScroll:true});
 put('fbd4','');el('undo').disabled=series.length===base;
}
act('startMode',()=>modes([2,4,4,6,8]));act('double',()=>modes([2,4,4,6,6]));act('none',()=>modes([2,4,6,8]));act('fruit',()=>modes(['Mango','Piña','Mango','Uva']));act('undo',()=>{series.pop();modes()});el('startMode').click();
ask('d4',['Unimodal','Bimodal','Amodal (sin moda)'],i=>i===1&&typeof series[0]==='number'&&stats(series).mode==='4 · 6','Dos máximos compartidos, 4 y 6.','Iguala las dos barras más altas de 4 y 6.');
function extremes(){
 const a=[num('lo'),5,num('hi'),4,6], r=stats(a).range;
 put('rangePlot',list(a)+dots(a,0,12));
 put('rangeFB',a[2]+' − '+a[0]+' = '+r+' h. '+(r===8?'¡Logrado! Prueba otro par de extremos.':'Ajusta la distancia.'));
}
range('lo',extremes);range('hi',extremes);
let crop=false,over=false;
function compare(){
 const d=num('gap'), a=crop?[12,16,16,16,20]:[4,4,4,4,4], b=crop?[12,12,16,20,20]:[4-d,4,4+d,3,5];
 const l=crop?12:0,h=crop?20:8;
 const row=(k,z)=>k+' · '+list(z)+' | μ '+stats(z).mu+' · σ '+fmt(stats(z).sd);
 put('compare',row('A',a)+dots(a,l,h,over?b:[])+row('B',b)+(over?' · B en rosa':dots(b,l,h)));
 el('gap').parentElement.hidden=crop;el('overlay').setAttribute('aria-pressed',over);el('overlay').textContent=over?'Separar':'Superponer';put('fbd5','');
}
range('gap',compare);act('crop',()=>{crop=true;compare()});act('delivery',()=>{crop=false;compare()});act('overlay',()=>{over=!over;compare()});
ask('d5',['A','B','Iguales'],i=>crop&&i===0,'A concentra tres entregas en 16. Su σ es 2,53 frente a 3,58 kg.','Elige Otra cosecha y busca la menor σ.');
options('pick',Y,(i,b)=>{
 const x=Y[i],d=x-4;
 put('distance',svg('<path stroke="white" d="M40 95H440"/><path stroke="'+yellow+'" stroke-width="9" d="M240 75h'+d*90+'"/>'+label(240,45,'μ = 4')+[2,3,4,5,6].map(v=>label(240+90*(v-4),125,v,x===v?yellow:mint)).join('')));
 put('diff',x+' − 4 = '+d+' kg · '+(d===0?'en la media':d<0?'por debajo':'por encima'));
});
el('pick').firstChild.click();
options('areas',Y.map(x=>'<span style="--side:'+Math.abs(x-4)*30+'px"></span>'+ (x-4)+' → '+(x-4)**2),i=>put('square','('+Y[i]+' − 4)² = '+(Y[i]-4)**2+' kg²'));
el('areas').firstChild.click();
act('checksq',e=>judge('sq',matchesAnswer('ss',10),'4 + 0 + 4 + 1 + 1 = 10 kg². Varianza = 10 / 5 = 2 kg².','Suma las áreas, sin dividir aún.',e.currentTarget));
let stage=0;
function steps(){
 const sample=el('scope').selectedIndex===1;
 const center=sample?'x̄':'μ', v=sample?'s²':'σ²', div=sample?4:5;
 const seq=[center+' = (2 + 4 + 6 + 3 + 5) / 5 = 4 kg','xᵢ − '+center+' → −2, 0, 2, −1, 1 kg','Σ(xᵢ − '+center+')² = 4 + 0 + 4 + 1 + 1 = 10 kg²',v+' = 10 / '+div+' = '+fmt(10/div)+' kg²',(sample?'s':'σ')+' = √('+fmt(10/div)+') ≈ '+fmt(Math.sqrt(10/div))+' kg'];
 put('model',sample?'<b>s² = Σ(xᵢ − x̄)² / (n − 1) · s = √s²</b><p>Usamos la media muestral x̄. Al estimarla con estos datos queda una diferencia determinada por las demás. Para estimar la varianza poblacional dividimos por n − 1, con n ≥ 2.</p>Lía · 10 / 4 = 2,5 kg². La dispersión muestral es de unos 1,58 kg.':'<b>σ² = Σ(xᵢ − μ)² / N · σ = √σ²</b><p>μ es la media de toda la población. N = 5 es el número de entregas. Cada xᵢ es un peso.</p>Lía · 10 / 5 = 2 kg². La dispersión alrededor de 4 kg es de unos 1,41 kg. Cambia a muestra y compara.');
 put('steps',seq.slice(0,stage+1).map((x,i)=>'<p class="chalk">'+(i+1)+' · '+x+'</p>').join(''));
 el('back').disabled=!stage;el('step').disabled=stage===4;
}
el('scope').onchange=()=>{stage=4;steps()};steps();act('step',()=>{stage++;steps()});act('back',()=>{stage--;steps()});
function summary(s){return 'Media '+fmt(s.mu)+' · Mediana '+fmt(s.med)+'<br>Rango '+fmt(s.range)+' · σ '+fmt(s.sd)}
range('last',x=>{
 const a=[14,15,16,17,x];put('extreme',list(a)+dots(a,14,33)+summary(stats(a)));put('fbd6','');
});
ask('d6',['Media','Mediana','Rango'],i=>num('last')===23&&i===1,'85 / 5 = 17. La tercera espera sigue siendo 16.','Necesitas sumar 85. Observa el tercer dato.');
let data=[];
function compute(){
 const raw=val('data').trim().split(/[;\n]/).map(x=>x.trim());
 data=raw.map(x=>Number(x.replace(',','.')));
 if(raw.length>30||raw.some(x=>!/^[-+]?\d+(?:[.,]\d{1,2})?$/.test(x))||data.some(x=>Math.abs(x)>10000))data=[];
 for(const k of ['remove','sort','save'])el(k).disabled=!data.length;
 el('add').disabled=data.length===30||(!data.length&&!!val('data').trim());
 if(!data.length){
 put('metrics','Revisa los límites y separadores. Ejemplo válido · −2,5; 0; 3'.replace('−','-'));
 put('calcplot','');put('working','');return;
 }
 const s=stats(data),m=Math.floor(s.n/2), precise=x=>x.toLocaleString('es-CO',{maximumFractionDigits:8});
 put('calcplot',dots(data)+'N = '+s.n+' · Σxᵢ = '+fmt(s.total));
 put('metrics',summary(s)+'<br>Moda · '+s.mode+' · σ² '+fmt(s.variance));
 const how=[
 list(data)+'<br>Σxᵢ / N = '+fmt(s.total)+' / '+s.n+' ≈ '+precise(s.mu),
 list(s.b)+'<br>Centro · '+(s.n%2?fmt(s.b[m]):'('+fmt(s.b[m-1])+' + '+fmt(s.b[m])+') / 2 = '+precise(s.med)),
 'Valor → frecuencia<br>'+[...s.freq].map(([x,c])=>fmt(x)+' → '+c).join(' | '),
 'Máximo − mínimo = '+fmt(s.hi)+' − ('+fmt(s.lo)+') = '+fmt(s.range),
 data.map((x,i)=>'('+fmt(x)+' − ('+precise(s.mu)+'))² ≈ '+precise(s.squares[i])).join('<br>')+'<br>σ² ≈ '+precise(s.ss)+' / '+s.n+' ≈ '+precise(s.variance)+'<br>σ ≈ √'+precise(s.variance)+' ≈ '+precise(s.sd)];
 el('working').scrollTop=0;put('working',how[el('method').selectedIndex]+'<br>Resumen redondeado · población completa.');
}
function set(a){el('data').value=a.map(fmt).join('; ');compute()}
el('data').oninput=el('method').onchange=compute;compute();
act('add',()=>set([...data,0]));act('remove',()=>set(data.slice(0,-1)));act('sort',()=>set(sorted(data)));
act('yucca',()=>set(Y));act('routeA',()=>set(A));act('routeB',()=>set(B));
act('save',()=>put('saved','Referencia · '+summary(stats(data))));
progress();
let ages=[14,15,14,16,15,14,17],ordered=false;
put('ages',chips(ages));
act('ageOrder',()=>{ordered=!ordered;put('ages',chips(ordered?sorted(ages):ages));put('ageSum','Suma = 105 años · N = 7')});
act('checkm1',e=>{
 const err=!matchesAnswer('a1',15)?'Divide 105 entre 7.':!matchesAnswer('a2',15)?'Ordena y mira la cuarta edad.':!matchesAnswer('a3',14)?'Busca la edad que aparece tres veces.':'La medida más frecuente es la moda.';
 judge('m1',matchesAnswer('a1',15)&&matchesAnswer('a2',15)&&matchesAnswer('a3',14)&&val('common')==='Moda','Media y mediana son 15 años. La moda es 14 años, con tres estudiantes.',err,e.currentTarget);
});
let pair=new Set();
function timeOrder(a){
 options('times',a,(i,b)=>{
 const x=a[i];
 if(pair.has(x))pair.delete(x);else if(pair.size<2)pair.add(x);
 b.setAttribute('aria-pressed',pair.has(x));put('pair',list([...pair])+' · pulsa de nuevo para retirar');
 });
 [...el('times').children].forEach((b,i)=>b.setAttribute('aria-pressed',pair.has(a[i])));
}
const times=[12,18,15,20,16,14];timeOrder(times);act('timeOrder',()=>timeOrder(sorted(times)));
act('checkm2',e=>judge('m2',pair.has(15)&&pair.has(16)&&matchesAnswer('minute',15)&&matchesAnswer('seconds',30),'(15 + 16) / 2 = 15,5 min. Medio minuto son 30 segundos.','Usa las posiciones 3 y 4 en orden. Convierte la parte decimal a segundos.',e.currentTarget));
const tasks=[
 ['Media de 6, 8, 10, 6, 10',[6,8,10],1,'Divide 40 entre los cinco registros.'],
 ['Moda de 3, 5, 5, 7, 8, 5',[3,7,5],2,'El valor 5 se repite tres veces.'],
 ['Mediana de 2, 4, 6, 8, 10, 12',[7,6,8],0,'Promedia los puestos 3 y 4.'],
 ['Rango de 9, 12, 15, 10, 14',[5,6,15],1,'Resta el menor del mayor.'],
 ['Con la misma unidad, ¿qué σ indica más dispersión?',[2,4,6],2,'La σ más alta indica mayor dispersión absoluta.']
];
let k=0;
function challenge(){
 const [q,arr,right,hint]=tasks[k];
 put('challenge','Reto '+(k+1)+' de 5<p class="chalk">'+q+'</p>');
 options('choices',arr,(i,b)=>{
 put('answer',i===right?'✓ Lía · '+arr[i]+'. '+hint:helpTask(k,hint));
 if(i!==right)return;
 if(++k===5){
 completarMision('m3','m3',40,b);progress();put('challenge','✓ Cinco verificaciones superadas');
 options('choices',['Volver a practicar'],()=>{k=0;put('answer','');challenge()});
 }else challenge();
 el('choices').firstChild.focus({preventScroll:true});
 });
}
challenge();
const report=['Ruta A · '+list(A),'Ruta B · '+list(B),'Ambas · media y mediana de 16 min','A · rango 4 min · σ ≈ 1,41 min','B · rango 12 min · σ ≈ 4,24 min'];
put('results',report.join('<br>'));
function invalidate(){el('download').disabled=true;put('fbm4','')}
invalidate();
for(const i of ['route','reason','limit','why'])el(i).oninput=invalidate;
act('checkm4',e=>{
 const ok=val('route')==='Ruta A'&&el('reason').selectedIndex===1&&el('limit').selectedIndex===2;
 const written=val('why').trim().length>=12;
 judge('m4',ok&&written,'Evidencia correcta. Descarga tu informe. Lía deja la redacción para revisión docente.',!ok?'Compara σ, recuerda el empate en media y limita la conclusión a estos viajes.':'Explica tu decisión con datos en al menos 12 caracteres.',e.currentTarget);
 el('download').disabled=!(ok&&written);
});
act('download',()=>{
 const canvas=document.createElement('canvas');canvas.width=1200;
 const ctx=canvas.getContext('2d'),lines=[];
 const add=(s,bold=false)=>{
 const font=bold?'bold 42px Arial':'32px Arial';ctx.font=font;
 let line='';
 for(const token of s.split(/(\s+)/)){
 if(ctx.measureText(line+token).width>1020&&line){lines.push([line,font]);line=''}
 for(const c of token){
 if(ctx.measureText(line+c).width>1020){lines.push([line,font]);line=''}
 line+=c;
 }}
 lines.push([line,font]);
 };
 add('Estadística bajo la lupa',true);add('Laboratorio de decisiones · Montería · Datos simulados');
 if(val('name').trim())add('Investigador/a · '+val('name').trim());
 add('Resultados en minutos',true);report.forEach(t=>add(t));
 add('Decisión · '+val('route'),true);add(val('reason')+' en los recorridos observados.');
 add('Justificación',true);add(val('why').trim().replace(/\s+/g,' '));
 add('Conclusión',true);add(val('limit')+'. La regularidad observada no garantiza puntualidad futura.');
 canvas.height=lines.length*64+160;
 ctx.fillStyle='#103d39';ctx.fillRect(0,0,1200,canvas.height);
 lines.forEach(([line,font],i)=>{ctx.font=font;ctx.fillStyle=font.startsWith('bold')?yellow:'white';ctx.fillText(line,80,106+i*64)});
 const a=document.createElement('a');a.download='Decision-Monteria.png';a.href=canvas.toDataURL();a.click();
});
const QUIZ = [
 {pregunta:'¿Qué medida localiza el centro por posición después de ordenar?',opciones:['Media','Mediana','Moda','Rango'],correcta:1,bien:'La mediana usa una o dos posiciones centrales.',mal:'La mediana se basa en posiciones. La media se calcula sumando y dividiendo.',objetivo:'o1'},
 {pregunta:'Un grupo estudió 5, 7 y 9 horas. ¿Cuál es la media en horas?',opciones:['7','21','3','9'],correcta:0,bien:'21 horas entre 3 estudiantes dan 7.',mal:'21 es el total. Divídelo entre tres para obtener 7.',objetivo:'o2'},
 {pregunta:'En 2, 4, 4, 6 y 8, ¿qué valor es la moda?',opciones:['2','8','4','6'],correcta:2,bien:'El 4 aparece dos veces.',mal:'La frecuencia máxima es dos y corresponde al valor 4.',objetivo:'o2'},
 {pregunta:'¿Cuál es la mediana de 10, 3, 8 y 5?',opciones:['5','8','13','6,5'],correcta:3,bien:'Ordenaste y promediaste los dos centrales.',mal:'En 3, 5, 8, 10 el centro se obtiene con (5 + 8) / 2 = 6,5.',objetivo:'o2'},
 {pregunta:'Las esperas fueron 3, 5, 7, 4 y 6 minutos. ¿Cuál es el rango?',opciones:['5 min','4 min','7 min','3 min'],correcta:1,bien:'Los extremos distan cuatro minutos.',mal:'Resta el mínimo del máximo. 7 − 3 = 4 minutos.',objetivo:'o2'},
 {pregunta:'Dos grupos tienen la misma media y unidad. ¿Qué indica una σ menor?',opciones:['Menos dispersión','Mayor media','Más observaciones','Menor mediana'],correcta:0,bien:'La desviación mide dispersión alrededor de la media.',mal:'Una σ menor indica menor dispersión alrededor de la media. El tamaño del grupo puede variar.',objetivo:'o1'},
 {pregunta:'Una entrega diaria tiene media 4 kg y σ = 0 kg en una semana. ¿Qué ocurrió?',opciones:['Un día pesó cero','Hubo variaciones','Cada entrega pesó 4 kg','Solo se pesó una vez'],correcta:2,bien:'Todas las diferencias son cero.',mal:'Para que la suma de cuadrados sea cero todas las entregas deben pesar 4 kg.',objetivo:'o3'},
 {pregunta:'Dos rutas promedian 20 min. A tiene σ de 2 min y B de 6 min. ¿Cuál presenta mayor dispersión?',opciones:['A','B','Empatan','Falta la moda'],correcta:1,bien:'6 min supera a 2 min en la misma unidad.',mal:'B tiene mayor σ. Compartir la media no implica igual regularidad.',objetivo:'o3'},
 {pregunta:'En una población de 5 datos, la suma de desviaciones cuadradas es 10. ¿Cuánto vale σ, redondeada a centésimas?',opciones:['2,00','1,58','3,16','1,41'],correcta:3,bien:'La raíz de 10 / 5 es aproximadamente 1,41.',mal:'Divide entre N = 5. La varianza es 2 y su raíz es 1,41 aproximadamente.',objetivo:'o2'},
 {pregunta:'En la biblioteca se esperaron 14, 15, 16, 17 y 33 minutos. ¿Qué centro cambia menos si 33 sube a 60?',opciones:['Mediana de 16','Media inicial de 19','Rango inicial de 19','Moda de 33'],correcta:0,bien:'El dato del centro sigue siendo 16.',mal:'La media aumenta. La mediana permanece en el tercer puesto con 16 minutos.',objetivo:'o3'}
];
// Ajustar el lienzo de Reveal en tabletas verticales sin cambiar el motor.
const portrait=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const dimensions=()=>portrait.matches?{width:940,height:1200}:{width:1280,height:720};
if(!MOVIL)portrait.addEventListener('change',()=>Reveal.configure(dimensions()));
for(const item of $$('.barra-nav button'))item.setAttribute('aria-label',item.textContent.trim());
for(const control of $$('input,textarea,select,button,a')){
 control.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
}
for(const input of $$('input,select,textarea')){
 input.addEventListener('keydown',e=>e.stopPropagation());
}
for(const board of $$('.desk')){
 const feedback=board.querySelector('[id^="fb"]');
 if(feedback)board.addEventListener('input',()=>{feedback.textContent=''});
}
// Cuaderno de Lía. Los ejemplos de consulta no otorgan XP.
const lessons=[
 ['Media','Resume el reparto equitativo. Usa todos los valores y cambia con los extremos.','Suma las cantidades de las tres cajas. Σxᵢ = 2 + 4 + 9 = 15 mangos.','Divide entre la cantidad de cajas. μ = Σxᵢ / N = 15 / 3 = 5 mangos.','Cada familia recibiría cinco si repartiéramos por igual.'],
 ['Mediana','Es el centro por posición. Ordena de menor a mayor antes de calcular.','Con 3, 4, 5, 7, 9, el puesto (N + 1) / 2 = 3 contiene el 5.','Con 3, 5, 8, 10, busca los puestos N/2 y N/2 + 1. Promedia (5 + 8) / 2 = 6,5.','En el segundo caso, dos tiempos quedan por debajo de 6,5 minutos y dos por encima.'],
 ['Moda','Identifica el valor o la categoría más frecuente. También sirve para datos cualitativos.','En 2, 4, 4, 6, 8 cuenta las apariciones. El 4 aparece dos veces y cada otro valor una vez.','El 4 es la moda. Sustituir 8 por 6 produce dos máximos, 4 y 6. El conjunto es bimodal.','Convención del laboratorio · Amodal (sin moda) cuando hay varios valores distintos y todos tienen igual frecuencia, como 2, 4, 6, 8.'],
 ['Rango','Mide la amplitud del conjunto. Solo intervienen sus extremos.','En 3, 5, 7, 4, 6 horas identifica el máximo 7 y el mínimo 3.','R = máximo − mínimo = 7 − 3 = 4 horas.','Hay cuatro horas de diferencia entre quien más y quien menos practicó. Los valores interiores podrían cambiar sin alterar el rango.'],
 ['Varianza','Resume la dispersión mediante diferencias al cuadrado. Las unidades también se elevan al cuadrado.','Para 2, 4, 6, 3, 5 kg, μ = 20 / 5 = 4 kg. Resta 4 a cada valor y eleva al cuadrado.','Suma 4 + 0 + 4 + 1 + 1 = 10 kg². Población completa · σ² = Σ(xᵢ − μ)² / N = 10 / 5 = 2 kg².','El promedio de las diferencias cuadradas es 2 kg². Si estimamos la varianza poblacional con una muestra aleatoria, s² = Σ(xᵢ − x̄)² / (n − 1) = 10 / 4 = 2,5 kg².'],
 ['Desviación estándar','Mide la dispersión alrededor de la media en la misma unidad que los datos.','Calcula la varianza según el alcance del estudio. N cuenta la población y n la muestra. μ y x̄ son sus respectivas medias.','Población · σ = √σ² = √2 ≈ 1,41 kg. Muestra · s = √s² = √2,5 ≈ 1,58 kg.','La desviación permite comparar regularidad en una misma unidad. Una σ menor indica menor dispersión, aunque la media sea igual.']
];
const guide=el('notebook');
const portraitLia=$('.hoja1 .pizarra svg').cloneNode(true);
portraitLia.setAttribute('viewBox','65 78 230 235');
const face=portraitLia.outerHTML;
function explain(i){
 const [name,definition,...steps]=lessons[i];
 put('topic','Lía · '+name);
 put('pages','<label>Comparar medidas <select id="concept">'+lessons.map(([t],j)=>'<option '+(j===i?'selected':'')+'>'+t+'</option>').join('')+'</select></label><p>'+definition+'</p><ol>'+steps.map(x=>'<li>'+x+'</li>').join('')+'</ol><small>Ejemplos con datos simulados · Córdoba</small>');
 el('concept').onchange=e=>{explain(e.target.selectedIndex);el('concept').focus()};
}
function notebook(){
 const state=ova.estado;
 put('topic','Mi progreso · '+state.xp+' / 220 XP');
 const entry=(n,title,done)=>boton((done?'✓ Logrado':'Pendiente')+' · '+title,'data-page="'+n+'"');
 put('pages','<b>Descubrimientos · 10 XP cada uno</b>'+discSlides.map((n,i)=>entry(n,['Variación','Reparto','Mediana','Moda','Cosecha','Valor extremo'][i],state.descubrimientos['d'+(i+1)])).join('')+
 '<p>Insignia Exploración · '+(state.insignias.explorador?'obtenida':'completa los seis descubrimientos')+'</p><b>Misiones e insignias · 40 XP cada una</b>'+
 ['Edades · Análisis','Tiempos · Precisión','Retos · Verificación','Informe · Decisión'].map((x,i)=>entry(i+18,x,state.misiones['m'+(i+1)])).join(''));
}
guide.onkeydown=e=>e.stopPropagation();
guide.addEventListener('close',()=>{guide.scrollTop=0});
guide.onclick=e=>{if(e.target.dataset.page){guide.close();ir(+e.target.dataset.page)}};
hojas.forEach((s,i)=>{
 const strip=s.querySelector('.strip'),score=strip.querySelector('span');
 const tools=document.createElement('div');
 tools.className='quick';
 const open=document.createElement('button');
 open.type='button';open.append(score);open.title='Misiones, insignias y progreso';
 open.setAttribute('aria-label','Consultar misiones, insignias y progreso');
 open.onclick=()=>{notebook();guide.showModal()};
 if(i>=3&&i<21){
 const help=document.createElement('button');
 help.type='button';help.innerHTML=face+' Lía · Guía';
 help.onclick=()=>{explain([0,0,0,1,1,2,3,5,4,4,5,5,0,0,2,1,3,5][i-3]);guide.showModal()};
 tools.append(help);
 }
 tools.append(open);strip.append(tools);
});
const examCards=[
 ['Estación escolar','1.º   2.º   3.º   4.º   5.º','Fíjate en qué operación describe la pregunta.'],
 ['Horas de estudio',[5,7,9],'Identifica la unidad antes de operar.'],
 ['Registro de conteos',[2,4,4,6,8],'Cada ficha representa un registro.'],
 ['Tiempos de espera',[10,3,8,5],'Revisa cuántos registros hay.'],
 ['Esperas en minutos',[3,5,7,4,6],'Identifica la medida solicitada.'],
 ['Dos grupos','μ de A = μ de B','Compara la misma variable en ambos grupos.'],
 ['Entregas de yuca','μ = 4 kg · σ = 0 kg','Piensa en las diferencias respecto a la media.'],
 ['Movilidad escolar','A · 20 min / σ 2 min<br>B · 20 min / σ 6 min','Lee por separado los dos indicadores de cada ruta.'],
 ['Población completa','N = 5<br>Σ(xᵢ − μ)² = 10','Distingue los datos disponibles de la medida solicitada.'],
 ['Biblioteca',[14,15,16,17,33],'Imagina que el último punto se desplaza a 60.']
];
function examVisual(){
 const index=$$('.quiz-puntos span').findIndex(x=>x.classList.contains('actual'));
 const q=$('.quiz-tarjeta h3');
 const n=q?parseInt(q.textContent,10)-1:index;
 const card=examCards[n];
 if(!card){put('visual',face+'<p>Lía · Revisa tu resultado y vuelve a experimentar cuando quieras.</p>');return}
 const [title,content,note]=card;
 put('visual','<small>Datos simulados · Córdoba</small><p>'+title+'</p>'+(Array.isArray(content)?([2,3].includes(n)?chips(content):dots(content)+list(content)):'<div class="examNote">'+content+'</div>')+'<div class="coach">'+face+'<span>Lía · '+note+'</span></div>');
}
new MutationObserver(examVisual).observe($('.quiz-tarjeta'),{childList:true});

ova.arrancar({
 alClic:b=>{if(b.dataset.go)ir(+b.dataset.go)},
 reveal:{...dimensions(),scrollActivationWidth:0,keyboardCondition:e=>!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:QUIZ,mezclarOpciones:true,mensajes:{alto:'Explicas tus decisiones con datos.',medio:'Repasa las medidas con la calculadora.',bajo:'Vuelve al reparto y a las distancias.'}}
});
})();
