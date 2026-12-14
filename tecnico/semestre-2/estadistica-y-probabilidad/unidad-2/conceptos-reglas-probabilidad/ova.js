(()=>{
'use strict';
const ova=OVA.crear({
 clave:'ova-conceptos-reglas-probabilidad-v1',xpMax:190,
 descubrimientos:['d1','d2','d3','d4','d5','d6','d7','d8']
});
const {estado,guardar,descubrir,completarMision,ganarInsignia,sumarXP,MOVIL,MOVIMIENTO}=ova;
const el=id=>document.getElementById(id), put=(id,s)=>el(id).innerHTML=s;
const act=(id,f)=>el(id).onclick=f, val=id=>el(id).value;
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const slides=all('.field'), dSlides=[4,5,7,8,10,12,14,15];
const fmt=n=>n.toLocaleString('es-CO',{maximumFractionDigits:2,useGrouping:false});
const pct=(n,t)=>t?fmt(n*100/t)+' %':'sin datos';
function probability(n,t){
 if(!t)return 'Sin datos';
 const gcd=(a,b)=>b?gcd(b,a%b):a, g=gcd(n,t);
 return n+'/'+t+(g>1&&n!==0&&n!==t?' = '+n/g+'/'+t/g:'')+(100*n%t?' ≈ ':' = ')+(n/t).toLocaleString('es-CO',{maximumFractionDigits:4})+' · '+(100*n%t?'≈ ':'')+pct(n,t);
}
function answer(v,x,unit=false){
 const a=v.trim().replace(',','.').replace(/\s*%$/,'');
 if(!unit&&v.includes('%'))return false;
 if(!/^(?:\d+(?:\.\d+)?|\.\d+)(?:\/\d+)?$/.test(a))return false;
 const [n,d=1]=a.split('/').map(Number);
 return d>0&&Number.isFinite(d)&&Math.abs(n/d-x)<.005;
}
const field=(id,t)=>'<label>'+t+' <input id="'+id+'" inputmode="text" size="8" autocomplete="off"></label>';
const btn=(text,attr='')=>'<button type="button" '+attr+'>'+text+'</button>';
function choices(id,labels,handler){
 put(id,labels.map((t,i)=>btn(t,'data-i="'+i+'"')).join(''));
 el(id).onclick=e=>{const b=e.target.closest('[data-i]');if(b)handler(+b.dataset.i,b)};
}
const press=(b,v)=>b.setAttribute('aria-pressed',!!v);
function selectOnly(id,i){[...el(id).children].forEach((b,j)=>press(b,j===i))}
function go(n){
 const s=slides[n-1];
 if(MOVIL)s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else{const {h,v}=Reveal.getIndices(s);Reveal.slide(h,v||0)}
 s.tabIndex=-1;s.focus({preventScroll:true});
}
const book=estado.diario??={seen:{},notes:{},rolls:{},solved:{}};
function note(key,text){book.notes[key]=text;guardar()}
const tries={};
function feedback(id,ok,text,more){
 const pane=el('fb'+id);
 tries[id]=ok?0:(tries[id]||0)+1;
 pane.className=ok?'good':'hint';
 pane.textContent=(ok?'✓ Lía · ':'Lía · Pista '+Math.min(tries[id],2)+' · ')+(!ok&&tries[id]>1&&more?more:text);
}
function check(id,ok,yes,no,extra,b){
 feedback(id,ok,ok?yes:no,extra);
 if(ok&&/^d\d$/.test(id)){descubrir(id,b);refresh()}
}
const gold='#ffdc70',mint='#87f0d0',pink='#ffb5b0';
const svg=(w,h,s)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const word=(x,y,t,size=18,color='white')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}">${t}</text>`;
function die(n,x=0,y=0,k=1){
 const dots=['','4','08','048','0268','02468','023568'][n];
 return `<g transform="translate(${x} ${y}) scale(${k})"><rect y="5" width="80" height="80" rx="15" fill="#d89c4e"/><rect width="80" height="80" rx="15" fill="#fff4d3"/>${[...dots].map(i=>`<circle cx="${18+i%3*22}" cy="${18+Math.floor(i/3)*22}" r="7" fill="#154b43"/>`).join('')}</g>`;
}
const coin=(letter,x,y,r)=>`<g transform="translate(${x} ${y})"><circle cy="4" r="${r}" fill="#d18628"/><circle r="${r}" fill="${gold}"/><circle r="${r-5}" fill="none" stroke="#9a5f11" stroke-width="2"/>${word(0,r*.36,letter,r,'#683a06')}</g>`;
const compass=`<g transform="translate(398 81)"><circle r="53" fill="#123934" stroke="${gold}" stroke-width="3"/><circle r="45" stroke="#c9ead5" fill="none" stroke-dasharray="2 6" stroke-width="5"/><path d="M-40 0H40M0-40V40" stroke="white"/><g transform="rotate(28)"><path fill="${pink}" d="M0 -41L11 0H-11Z"/><path fill="#fff3cc" d="M0 41L11 0H-11Z"/></g>${word(0,-59,'N',15,gold)}</g>`;
const terrain=`<path d="M0 131Q73 55 137 119T307 103L343 181H0" fill="#347467"/><path d="M0 175L90 92L167 159L229 117L323 176L520 129V395H0" fill="#246052"/><path d="M192 136Q112 203 251 210T327 283Q286 321 498 352" stroke="#66bebb" stroke-width="22" fill="none"/><path d="M192 136Q112 203 251 210T327 283Q286 321 498 352" stroke="#d1ffef" stroke-dasharray="12 8" stroke-width="2" fill="none"/>`;
const lia=`<path d="M22 232Q-12 169 32 120Q70 71 131 124Q172 169 143 237" fill="#162434"/><path d="M8 275Q14 196 83 202Q145 197 160 275" fill="#f7c351"/><path d="M45 210L81 261L119 210" fill="#008875"/><circle cx="81" cy="161" r="56" fill="#c57d4f"/><path fill="#1d2736" d="M21 152Q30 72 106 105Q147 119 138 171L99 131L72 146L81 126Z"/><g stroke="#172c37" stroke-width="4" fill="none"><circle cx="58" cy="167" r="19"/><circle cx="105" cy="167" r="19"/><path d="M77 167H86M71 192Q81 203 92 192"/></g><circle cx="58" cy="167" r="4"/><circle cx="105" cy="167" r="4"/><path fill="#f9d481" d="M30 117Q26 46 83 62Q139 45 137 117Z"/><path stroke="#9d5527" stroke-width="14" d="M29 106H137"/><ellipse cx="82" cy="117" rx="82" ry="12" fill="#ffdf94"/><path d="M30 224L79 237L132 224V278H30Z" fill="#fffae3" stroke="#a16225" stroke-width="4"/><path d="M79 237V278" stroke="#bd9866" stroke-width="3"/>`;
const portrait=svg(174,230,'<g transform="translate(4 -51)">'+lia+'</g>');
put('landscape',svg(500,395,terrain+compass+`<path d="M47 248Q17 115 121 73T233 122T403 221Q468 276 362 321T240 288" fill="none" stroke="${gold}" stroke-width="4" stroke-dasharray="9 9"/>${coin('C',119,73,38)}${die(5,231,77,.82)}<g transform="translate(30 93)">${lia}</g><g transform="translate(365 222) rotate(14)"><rect width="62" height="84" rx="7" fill="#fff3d6"/>${word(31,55,'7',37,'#14514a')}</g>${word(267,356,'Río Sinú',22,gold)}`)+'<strong>Lía · Guía de expedición</strong>');
put('welcome',portrait+'<p>¿El 50 % garantiza cinco caras en diez intentos?</p>');
// El gesto acompaña la tarea. La portada conserva el dibujo original.
function guide(mode){
 const thinking=mode==='pensar', happy=mode==='logro';
 const face=lia.split('<path d="M30 224')[0]
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}
function motion(node,frames){
 if(MOVIMIENTO&&node?.animate)node.animate(frames,{duration:430,easing:'ease-out'});
}
function toss(n){return Math.floor(Math.random()*n)}
function showFirst(){
 const {guess,results}=book.first;
 const c=results.filter(x=>x===0).length;
 put('welcome',svg(420,165,results.map((x,i)=>coin(x?'S':'C',42+i%5*82,39+Math.floor(i/5)*82,32)).join(''))+'C = cara · S = sello');
 put('firstRun',c+' caras y '+(10-c)+' sellos');
 put('predictFB','Lía · Predijiste '+guess+' y salieron '+c+' caras. En otra serie puede cambiar. El 50 % describe cada lanzamiento, sin garantizar cinco caras.');
}
act('try10',()=>{book.first={guess:val('guess'),results:Array.from({length:10},()=>toss(2))};book.initial??=book.first;guardar();showFirst();
 all('#welcome svg>g').forEach(g=>motion(g,[{opacity:.2},{opacity:1}]))});
if(book.first){el('guess').value=book.first.guess;showFirst()}
// Escala discreta de sextos.
const levels=[['Obtener 7 en un dado de seis caras',0],['Obtener cara al lanzar una moneda equilibrada',3],['Obtener menos de 6 en un dado equilibrado',5],['Obtener de 1 a 6 en ese dado',6]];
let level=0;
function scale(){
 const v=+val('tick');
 put('scale',svg(460,146,'<path stroke="white" stroke-width="5" d="M32 72H428"/>'+Array.from({length:7},(_,i)=>`<circle cx="${32+i*66}" cy="72" r="${i===v?14:5}" fill="${i===v?gold:mint}"/>`+word(32+i*66,113,i+'/6',17)).join('')+word(58,34,'Imposible')+word(402,34,'Seguro'))+probability(v,6));
 el('tick').setAttribute('aria-valuetext',v+' sextos');
 put('scaleTask','Reto '+(level+1)+'/4 · '+levels[level][0]);
}
el('tick').oninput=()=>{scale();put('fbd1','')};scale();
act('testd1',e=>{
 const v=+val('tick'),target=levels[level][1];
 if(v!==target)return feedback('d1',false,v<target?'Hay más resultados favorables.':'Hay menos resultados favorables.',['Un dado convencional termina en 6.','Representa la mitad de seis.','Solo queda fuera el 6.','Todas las caras cumplen.'][level]);
 if(level===3){check('d1',true,'El evento seguro incluye todos los resultados. Completaste la escala.','','',e.currentTarget);level=0}
 else{feedback('d1',true,['El 7 es imposible en ese dado.','La mitad equivale a 3/6.','Cinco caras de seis son menores que 6.'][level]);level++}
 scale();
});
// Frecuencia acumulada. Cada punto conserva el conteo real de su ensayo.
const events=['Cara','Par','Seis'], target=[.5,.5,1/6];
function graph(){
 const i=el('game').selectedIndex,s=book.rolls[i],t=target[i];
 const path=s?.points.map(([n,c])=>(45+365*n/s.n)+','+(133-112*c/n)).join(' ')||'';
 put('plot',svg(450,173,word(20,26,'1')+word(20,138,'0')+'<path d="M45 19V133H414" fill="none" stroke="white"/><path stroke="'+gold+'" stroke-dasharray="9 5" stroke-width="3" d="M45 '+(133-112*t)+'h365"/><polyline stroke="'+mint+'" fill="none" stroke-width="3" points="'+path+'"/>'+word(223,160,'Ensayos · '+(s?.n||0)))+'Teoría (– –) '+pct(t,1)+' · Observada (—) '+(s?pct(s.hits,s.n):'pendiente'));
 el('forecast').disabled=!!s;
 if(s)el('forecast').selectedIndex=s.pred;
 put('fbd2','');
 const stamp=s?'<span class="last">'+svg(96,100,i?die(s.last,8,6):coin(s.last[0],48,47,43))+'</span>':'';
 put('compare',s?stamp+'Último resultado · '+s.last+'<br>'+s.hits+' de '+s.n+' → '+pct(s.hits,s.n)+' · '+(s.pred===Math.sign(s.hits*(i===2?6:2)-s.n)+1?'Coincide con tu predicción.':'Difiere de tu predicción.'):'Ejemplo · En 10 intentos con 7 aciertos, la frecuencia es 7/10 = 70 %.');
}
choices('runs',[1,10,50,100,1000].map(n=>'+'+n),(k,b)=>{
 const i=el('game').selectedIndex,s=book.rolls[i]??={n:0,hits:0,points:[],pred:el('forecast').selectedIndex};
 const batch=[1,10,50,100,1000][k];
 for(let j=1;j<=batch;j++){
 const x=toss(i?6:2)+1;s.last=i?x:x===1?'Cara':'Sello';s.n++;
 if(i===0?x===1:i===1?x%2===0:x===6)s.hits++;
 if(s.n<30||j%Math.ceil(batch/50)===0||j===batch)s.points.push([s.n,s.hits]);
 }
 if(s.points.length>250)s.points=s.points.filter((_,j)=>j%2===0||j===s.points.length-1);
 guardar();graph();flip($('#compare svg'),i!==0);put('fbd2','');
});
el('game').onchange=graph;
act('resetRuns',()=>{const i=el('game').selectedIndex;if(book.rolls[i])book.lastSeries={...book.rolls[i],i};delete book.rolls[i];guardar();graph();flip($('#compare svg'),i!==0);put('fbd2','')});
graph();
choices('d2',['Debe salir igual','Puede variar','La teoría cambia'],(i,b)=>{
 if(!(book.rolls[el('game').selectedIndex]?.n>=10))return feedback('d2',false,'Pulsa +10 antes de comparar.');
 check('d2',i===1,'Cada serie puede variar. Con muchos ensayos suele acercarse a la teoría, sin seguir una trayectoria fija.',i===0?'Ensaya otra serie. No hay una cuota de aciertos.':'El modelo del dado o moneda sigue igual.','Distingue lo observado de la probabilidad de cada intento.',b);
});
const six=[1,2,3,4,5,6];
function flip(g,dice){
 if(!g)return;
 g.style.transformBox='fill-box';g.style.transformOrigin='center';
 motion(g,[{transform:dice?'translateY(-5px) rotate(-55deg)':'scaleX(1)'},{transform:dice?'rotate(12deg)':'scaleX(.07)'},{transform:'none'}]);
}
function roll(){const x=toss(6)+1;put('single',svg(390,176,die(x,130,10,1.6))+'Resultado observado · '+x);flip($('#single svg'),true);note('Dado','Último resultado '+x)}
act('roll',roll);put('single',svg(390,176,die(4,130,10,1.6))+'Ejemplo · resultado 4');
function mult(id,labels,change=()=>{}){
 const set=new Set();
 choices(id,labels,(i,b)=>{if(set.has(i))set.delete(i);else set.add(i);press(b,set.has(i));change(set)});
 [...el(id).children].forEach(b=>press(b,false));
 return set;
}
const same=(set,keys)=>set.size===keys.length&&keys.every(i=>set.has(i));
const parity=mult('parity',six,()=>put('fbparity',''));
act('testparity',e=>check('parity',same(parity,[1,3,5]),'El evento {2, 4, 6} incluye tres resultados.','Selecciona todos los divisibles por dos.','Revisa 2, 4 y 6.',e.currentTarget));
// Fichas y extracciones.
let bag=[4,3,3];
const colors=['Rojas','Azules','Verdes'];
const sum=a=>a.reduce((x,y)=>x+y,0);
function tokens(a){
 const letters=['R','A','V'],fill=[pink,'#91dcff',mint];
 const n=sum(a),cols=Math.min(10,n);
 let pieces='',i=0;
 a.forEach((v,k)=>{for(let j=0;j<v;j++,i++){
 const x=225+(i%cols-(cols-1)/2)*40,y=49+Math.floor(i/cols)*40;
 pieces+=`<circle cx="${x}" cy="${y}" r="18" fill="${fill[k]}"/>`+word(x,y+6,letters[k],18,'#132e34');
 }});
 return svg(450,65+Math.ceil(n/cols)*40,`<path d="M19 4Q225 46 431 4L445 ${48+40*Math.ceil(n/cols)}Q225 ${70+40*Math.ceil(n/cols)} 5 ${48+40*Math.ceil(n/cols)}Z" fill="#ffffff12" stroke="#b9e5d7" stroke-width="3"/>`+pieces);
}
function renderBag(){
 put('sack',tokens(bag));
 put('ratio','P(roja) = '+probability(bag[0],sum(bag)));
 put('adjust',colors.map((c,i)=>'<div>'+c+' · '+bag[i]+'<br>'+[-1,1].map(x=>btn(x===1?'+':'−',`aria-label="${x===1?'Añadir':'Quitar'} ${c}" data-k="${i}" data-add="${x}" ${(x===1?sum(bag)>=20:!bag[i]||sum(bag)===1)?'disabled':''}`)).join('')+'</div>').join(''));
 put('drawn','');put('fbd3','');
}
el('adjust').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 bag[+b.dataset.k]+=+b.dataset.add;renderBag();
 const buttons=el('adjust').children[+b.dataset.k].querySelectorAll('button');
 (buttons[b.textContent==='+'?1:0].disabled?[...buttons].find(x=>!x.disabled):buttons[b.textContent==='+'?1:0])?.focus({preventScroll:true});
};
act('newBag',()=>{bag=[4,3,3];renderBag()});renderBag();
act('draw',()=>{
 const x=toss(sum(bag)),c=x<bag[0]?'roja':x<bag[0]+bag[1]?'azul':'verde';
 put('drawn','Salió una '+c+'. Vuelve a la bolsa.');
 const ficha=all('#sack circle')[x];
 motion(ficha,[{opacity:1},{opacity:.18},{opacity:1}]);
 note('Extracción con devolución','Ficha '+c+' · P(roja) = '+probability(bag[0],sum(bag)));
});
choices('d3',['Igualar todos los colores','Rojas = resto'],(i,b)=>{
 const ok=bag[0]===bag[1]+bag[2]&&i===1;
 if(ok)note('Mitad de la bolsa',bag[0]+' rojas de '+sum(bag));
 check('d3',ok,'La mitad roja y la otra mitad de otros colores.','Compara rojas con azules y verdes juntas.','Desde el inicio, agrega dos rojas para obtener 6 de 12.',b);
});
// Los mismos doce pares en las tres vistas.
const pairs=['C','S'].flatMap(c=>six.map(n=>c+n));
let view=0,built=false;
for(const id of ['missC','missS'])put(id,'<option value="">Elige</option>'+six.map(x=>'<option>'+x+'</option>').join(''));
function tree(){
 const filter=el('filterPairs').selectedIndex;
 const good=i=>filter===0|| (filter===1?[1,3,5].includes(i):i>9);
 const texts=pairs.map((x,i)=>!built&&[2,10].includes(i)?x[0]+'?':x);
 let branches='',table='';
 texts.forEach((x,i)=>{
 const a=26+(i%6)*46,offset=i>=6?218:0;
 const c=good(i)?gold:'#bee6d8';
 branches+=`<path d="M${35+offset} 142L${129+offset} ${a}" stroke="${c}" stroke-width="2"/>`+word(158+offset,a+6,(built&&filter&&good(i)?'✓ ':'')+x,21,c);
 table+='<span class="'+(built&&filter&&good(i)?'highlight':'')+'">'+(built&&filter&&good(i)?'✓':'')+x+'</span>';
 });
 put('paths',view===0?svg(440,280,branches+word(20,148,'C',22)+word(236,148,'S',22))+'<span class="sr">'+texts.join(', ')+'</span>':view===1?'<div class="matrix">'+table+'</div>':'{ '+texts.map((x,i)=>(built&&filter&&good(i)?'✓ ':'')+'('+x[0]+', '+x[1]+')').join(', ')+' }');
 put('matches',built?'Favorables · '+pairs.filter((x,i)=>good(i)).join(', ')+' · '+probability(texts.filter((x,i)=>good(i)).length,12):'Completa C? y S?');
 selectOnly('views',view);
}
choices('views',['Árbol','Tabla','Conjunto'],i=>{view=i;tree()});tree();
el('filterPairs').onchange=tree;
for(const id of ['missC','missS'])el(id).onchange=()=>{built=false;el('filterPairs').disabled=true;el('filterPairs').selectedIndex=0;tree();put('fbd4','')};
act('testd4',e=>{
 built=val('missC')==='3'&&val('missS')==='5';
 el('filterPairs').disabled=!built;tree();
 check('d4',built,'12 pares sin repetir. Prueba los filtros.','Busca el número ausente en cada fila.','Cada una debe contener del 1 al 6.',e.currentTarget);
 if(built)note('Espacio muestral','2 × 6 = 12 pares · '+pairs.join(', '));
});
let faces;
function faceTask(){
 const update=s=>{put('diceRatio','Seleccionadas · '+probability(s.size,6));put('fbfaces','')};
 faces=mult('faces',six.map(n=>svg(80,86,die(n))+'<span class="sr">Cara '+n+'</span>'),update);update(faces);
}
el('diceTask').onchange=faceTask;faceTask();
act('testfaces',e=>{
 const keys=[[0,1],[4],[4,5]][el('diceTask').selectedIndex];
 check('faces',same(faces,keys),'Favorables · '+keys.map(x=>x+1).join(', ')+'. P(A) = '+probability(keys.length,6),'Comprueba cada cara antes de contar.','Se esperan '+keys.length+' caras. No incluyas el límite en una desigualdad estricta.',e.currentTarget);
});
const tenths=mult('tenths',Array.from({length:10},(_,i)=>i+1),s=>{put('fraction',probability(s.size,10));put('fbd5','')});
put('fraction','0/10 = 0 %');
act('testd5',e=>{
 const ok=tenths.size===7&&answer(val('decimal'),.7)&&!val('decimal').includes('/')&&answer(val('percent'),70,true);
 check('d5',ok,'7 ÷ 10 = 0,7. Al multiplicar por 100 obtienes 70 %. ',tenths.size!==7?'Marca siete casillas.':'Divide 7 entre 10 y escribe el decimal.','Mueve la coma dos lugares para convertir a porcentaje.',e.currentTarget);
 if(ok)note('Equivalencia','7/10 = 0,7 = 70 %');
});
const seenBags=new Set();
function next(i){
 selectOnly('returnOps',i);
 put('nextBag',tokens([4-i,6])+(4-i)+' rojas · 6 azules<br>P(roja) = '+probability(4-i,10-i));
 seenBags.add(i);
}
choices('returnOps',['Con devolución','Sin devolución'],next);next(0);
choices('replace',['Con devolución','Sin devolución'],(i,b)=>check('replace',i===1&&seenBags.size===2,'Sin devolverla quedan 3 rojas de 9. Antes había 4 de 10.',seenBags.size<2?'Observa ambas bolsas.':'Si devuelves la roja, la bolsa no cambia.','Compara 3/9 con 4/10.',b));
// Distribución con márgenes fijos. Orden de celdas: ambas, celular, Chrome, ninguna.
function cells(k){return [k,10-k,8-k,2+k]}
function population(k,filter=0){
 let people='',j=0;
 const tags=['AB','A','B','–'];
 cells(k).forEach((n,g)=>{
 for(let z=0;z<n;z++,j++){
 const on=filter===0||g===0||(filter===1&&g===2)||(filter===2&&g===1);
 const x=25+j%10*45,y=23+Math.floor(j/10)*66;
 people+=`<g transform="translate(${x} ${y})" opacity="${on?1:.28}"><circle cy="-9" r="9" fill="${[gold,mint,pink,'#eef2ff'][g]}"/><path d="M-15 16Q-14-11 0 2Q14-11 15 16Z" fill="${[gold,mint,pink,'#eef2ff'][g]}"/>${word(0,37,tags[g],16)}</g>`;
 }});
 return svg(450,134,people);
}
function matrix(k){
 const [both,a,b,neither]=cells(k);
 return '<table><thead><tr><th>Estudiantes</th><th>Chrome</th><th>Otro</th><th>Total</th></tr></thead><tbody>'+[['Celular',both,a,10],['Otro equipo',b,neither,10],['Total',8,12,20]].map(r=>'<tr><th>'+r[0]+'</th>'+r.slice(1).map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
let focus=0;
function filter(i){
 focus=i;selectOnly('filters',i);
 put('people',population(4,i)+'<small>A celular · B Chrome · AB ambos · – ninguno</small>');
 put('focusPeople',['20 estudiantes · 10 A, 8 B, 4 ambos','8 usan Chrome · 4 también celular','10 usan celular · 4 también Chrome','4 usan ambos · 4/20 = 20 %'][i]);
 put('fbd6','');
}
choices('filters',['Todos','Chrome','Celular','Ambos'],filter);filter(0);
act('testd6',e=>{
 const ok=focus===2&&answer(val('reverse'),40,true);
 check('d6',ok,'4 de los 10 usuarios de celular usan Chrome. Es 40 %, distinto de 50 %.',focus!==2?'Activa el filtro Celular.':'Ahora el grupo de referencia es de diez.','Divide 4 entre 10 y multiplica por 100.',e.currentTarget);
 if(ok)note('Condiciones inversas','P(celular dado Chrome) = 4/8. P(Chrome dado celular) = 4/10.');
});
const joint=mult('joint',pairs,s=>{put('jointCount','Selección · '+probability(s.size,12));put('fbjoint','')});
act('testjoint',e=>check('joint',same(joint,[1,3,5]),'C2, C4 y C6. 3/12 = 1/4, igual al producto.','Busca simultáneamente C y un número par.','Revisa los pares de la primera fila.',e.currentTarget));
const relations=new Set();
function crossing(){
 const k=+val('intersection');
 put('cross',population(k)+matrix(k)+'<small>A celular · B Chrome · AB ambos · – ninguno</small>');
 put('product','Coincidencias · '+k+'<br>P(A | B) = '+k+'/8 = '+pct(k,8)+' · P(A) = 50 %<br>P(A ∩ B) = '+k+'/20 = '+pct(k,20)+'<br>P(A) × P(B) = 0,5 × 0,4 = 20 %');
 put('fbd7','');
}
el('intersection').oninput=crossing;crossing();
choices('d7',['Independencia','Dependencia'],(i,b)=>{
 const k=+val('intersection'),ok=(k===4)===(i===0);
 if(!ok)return feedback('d7',false,k===4?'La probabilidad conjunta coincide con el producto.':'Compara '+pct(k,20)+' con 20 %.','La igualdad exacta significa independencia.');
 relations.add(i);note(i?'Dependencia':'Independencia',k+' coincidencias · '+pct(k,20)+(i?' ≠ ':' = ')+'20 %');
 put('found',[...relations].map(j=>j?'✓ Dependencia':'✓ Independencia').join(' · '));
 if(relations.size===2)check('d7',true,'Has demostrado ambas relaciones. La coincidencia cambia aunque los totales sigan iguales.','','',b);
 else feedback('d7',true,'El producto sigue en 20 %. Observa si la coincidencia lo iguala y busca la otra relación.');
});
const devices=['Celular','Computador','Tableta'];
put('traffic',devices.map((x,i)=>'<label>'+x+'<input id="device'+i+'" type="number" min="0" max="9999" value="'+[50,35,15][i]+'"></label>').join(''));
function counts(){return devices.map((_,i)=>el('device'+i).valueAsNumber)}
function traffic(){
 const a=counts(),t=sum(a);
 put('fbd8','');
 if(!a.every(x=>Number.isInteger(x)&&x>=0&&x<=9999)||!t){put('trafficChart','Usa enteros de 0 a 9999 y un total positivo.');return null}
 put('trafficChart',t+' visitas'+a.map((v,i)=>`<div class="bar"><i style="width:${v*100/t}%"></i></div>${devices[i]} · ${v}/${t} = ${pct(v,t)}`).join(''));
 book.web=a;guardar();return a;
}
devices.forEach((_,i)=>el('device'+i).oninput=traffic);
function webSet(a){a.forEach((v,i)=>el('device'+i).value=v);traffic()}
webSet(book.web||[50,35,15]);act('restoreWeb',()=>webSet([50,35,15]));
choices('d8',[...devices,'Empate en el primer lugar'],(i,b)=>{
 const a=traffic();if(!a)return;
 const m=Math.max(...a),winner=a.filter(x=>x===m).length>1?3:a.indexOf(m);
 check('d8',i===winner,'La mayor proporción es '+pct(m,sum(a))+'. Describe estas visitas, no garantiza las siguientes.','Compara las barras más largas.','Busca el mayor conteo y revisa si hay empate.',b);
 if(i===winner)note('Decisión digital',(devices[i]||'Empate')+' · '+m+' de '+sum(a)+' visitas. No garantiza el próximo acceso.');
});
// Mapa de estaciones y sellos. Los casos ya acreditados no vuelven a sumar.
const routes=['Río','Sendero','Cruce','Mirador','Cartógrafo','Tarjetas','Enigma'];
const stops=[4,8,11,15,17,18,19],sizes=[3,4,4];
const seals=['Explorador de posibilidades','Cartógrafo','Calculista','Analista del azar','Experto en probabilidad'];
const keys=['explorador','m1','m2','m3','expert'];
function cleared(i){
 return i<4?dSlides.map((n,j)=>[n,j]).filter(([n])=>n>=stops[i]&&n<stops[i+1]).every(([,j])=>estado.descubrimientos['d'+(j+1)]):estado.misiones['m'+(i-3)];
}
const marks=[
 'M12 2L18 18L12 15L6 18Z M12 5V14',
 'M2 5L9 2L15 6L22 3V19L15 22L9 18L2 21Z M9 2V18M15 6V22',
 'M5 19L19 5M9 7A2 2 0 1 1 5 7A2 2 0 1 1 9 7M19 17A2 2 0 1 1 15 17A2 2 0 1 1 19 17',
 'M3 3V21H22M8 16V12M13 16V5M18 16V9',
 'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z'
];
const shown=new Set(Object.keys(estado.insignias));
function sealIcon(i){
 return svg(40,40,`<circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-dasharray="2 3"/><path transform="translate(8 8)" d="${marks[i]}" stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2"/>`);
}
function refresh(){
 ova.refrescarProgreso();
 if(estado.xp===190)ganarInsignia('expert',el('passport'));
 const coords=[[14,26],[42,15],[70,31],[87,53],[62,69],[36,54],[14,78]];
 put('trail',svg(500,395,terrain+compass+'<polyline points="'+coords.map(([x,y])=>x*5+','+y*3.95).join(' ')+'" fill="none" stroke="'+gold+'" stroke-width="5" stroke-dasharray="8 8"/>')+routes.map((s,i)=>btn((cleared(i)?'✓ ':book.seen[i]?'◉ ':'○ ')+s,`data-go="${stops[i]}" style="left:${coords[i][0]}%;top:${coords[i][1]}%" aria-label="${s} · ${cleared(i)?'completa':book.seen[i]?'visitada':'pendiente'}"`)).join(''));
 put('passport','<b>'+estado.xp+' / 190 XP · '+Object.keys(estado.insignias).length+' de 5 sellos</b><progress max="190" value="'+estado.xp+'" aria-label="Progreso en XP"></progress><small>○ Pendiente · ◉ Visitada · ✓ Completa</small>');
 put('badges',seals.map((s,i)=>'<span class="seal '+(estado.insignias[keys[i]]?'earned':'')+'" data-insignia="'+keys[i]+'">'+sealIcon(i)+'<span>'+(estado.insignias[keys[i]]?'✓ ':'○ ')+s+'</span></span>').join(''));
}
function showSeals(){
 all('#badges .earned').forEach(b=>{
  const key=b.dataset.insignia;
  if(shown.has(key))return;
  shown.add(key);
  motion(b,[{transform:'scale(.84) rotate(-5deg)'},{transform:'scale(1.035)'},{transform:'none'}]);
 });
}
function visit(s){
 if(s.classList.contains('s16'))showSeals();
 const n=slides.indexOf(s)+1;
 let i=stops.length-1;while(i>=0&&n<stops[i])i--;
 if(i>=0&&n<=19&&n!==16&&!book.seen[i]){book.seen[i]=true;guardar();refresh()}
}
refresh();
const tasks=[
 ['Lanzar un dado','{1, 2, 3, 4, 5, 6}','Obtener un número par'],
 ['Sacar una ficha','{roja, azul, verde}','Obtener una ficha roja'],
 ['Registrar el primer dispositivo','{celular, computador, tableta}','Entrar desde celular']
];
const cards=['Un número par','Un número mayor que 7','Exactamente el 3','Convierte 3/10 a porcentaje'];
const solutions=[[1,3,5,7,9],[7,8,9],[2]];
const digital=['P(Chrome)','P(celular)','P(celular dado Chrome)','¿Son independientes? Elige la justificación.'];
const index=[0,0,0,0];let selected;
function render(m){
 const i=index[m],end=i===sizes[m-1];
 el('testm'+m).hidden=end;put('fbm'+m,'');
 if(end){
 put('mission'+m,'<h3>✓ '+seals[m]+'</h3>Completaste '+i+' ejercicios. Puedes repetirlos sin duplicar XP.<p>'+btn(m<3?'Siguiente misión':'Ir a evaluación','data-go="'+(17+m)+'"')+'</p>');
 return;
 }
 let content='<b>Caso '+(i+1)+' de '+sizes[m-1]+'</b>';
 if(m===1){
 put('board1',[svg(400,180,die(3,123,8,1.9)),tokens([4,3,3]),svg(400,180,'<g fill="none" stroke="'+mint+'" stroke-width="6"><rect x="25" y="43" width="59" height="110" rx="10"/><rect x="105" y="16" width="165" height="102" rx="6"/><path d="M187 119v28m-48 0h96"/><rect x="293" y="28" width="92" height="122" rx="8"/></g>')][i]+['Dado de seis caras','Bolsa de tres colores','Portal del colegio'][i]);
 content+='<p>Relaciona los tres elementos de esta escena.</p>'+['Experimento','Espacio muestral','Evento'].map((t,j)=>'<label>'+t+'<select id="match'+j+'"><option value="">Selecciona</option>'+ova.mezclar([0,1,2]).map(k=>'<option value="'+k+'">'+tasks[k][j]+'</option>').join('')+'</select></label>').join('');
 }else if(m===2){
 put('board2',i<3?'Selecciona todas las tarjetas favorables.<div id="deck"></div>':'<span class="big">3 / 10</span>Multiplica el cociente por cien.');
 if(i<3)selected=mult('deck',Array.from({length:10},(_,j)=>j+1));
 content+='<h3>'+cards[i]+'</h3>'+field('cardValue',i===3?'Porcentaje (%)':'Fracción o decimal')+'<small>Ejemplo · 2/10 = 0,2 = 20 %.</small>';
 }else{
 put('board3',population(4)+matrix(4)+'<small>A celular · B Chrome · AB ambos · – ninguno</small>');
 content+='<h3>'+digital[i]+'</h3>'+(i===3?'<label>Conclusión<select id="indep"><option>Selecciona</option><option>No, 8 + 10 = 18</option><option>Sí, 0,2 = 0,4 × 0,5</option><option>No, 4/8 = 0,5</option></select></label>':field('webValue','Fracción o decimal'));
 }
 put('mission'+m,content);
}
function grade(m,b){
 const i=index[m],id='m'+m;
 let ok,yes,no,more;
 if(m===1){
 const wrong=[0,1,2].find(j=>val('match'+j)!==String(i));ok=wrong===undefined;
 no=['Identifica qué acción se realiza.','Incluye todos los resultados de esta escena.','El evento debe poder ocurrir en este experimento.'][wrong];
 more='Fíjate en '+['las caras del dado','el color de la ficha','el equipo, no el navegador'][i]+'.';
 yes=tasks[i][2]+' es un evento porque reúne resultados de '+tasks[i][1]+'.';
 }else if(m===2){
 const keys=solutions[i], targetValue=[.5,.3,.1,30][i], goodSet=i===3||same(selected,keys);
 ok=goodSet&&answer(val('cardValue'),targetValue,i===3);
 no=!goodSet?'Cuenta solo las tarjetas que cumplen la condición. Cada una aporta 1/10.':i===3?'Multiplica por 100.':'Divide los favorables entre las diez tarjetas.';
 more=['Busca los múltiplos de dos.','El 7 no supera a 7. Empieza por el número siguiente.','Solo una tarjeta tiene ese número.','3/10 equivale a 0,30.'][i];
 yes=i===3?'Tres de cada diez equivalen a treinta de cada cien. 3/10 × 100 = 30 %.':keys.map(x=>x+1).join(', ')+' → '+probability(keys.length,10);
 }else{
 ok=i===3?el('indep').selectedIndex===2:answer(val('webValue'),[.4,.5,.5][i]);
 no=['Usa el total de la columna Chrome.','Lee el total de la fila celular.','Ya sabes que usó Chrome. Los demás accesos quedan fuera del denominador.','Compara el producto con la coincidencia.'][i];
 more=['Hay 8 de 20.','Hay 10 de 20.','Cuatro de los ocho usuarios de Chrome.','4/20 es la probabilidad conjunta.'][i];
 yes=['Chrome · 8/20 = 0,4.','Celular · 10/20 = 0,5.','De los 8 accesos por Chrome, 4 son de celular. 4/8 = 0,5.','Son independientes porque la probabilidad conjunta coincide con el producto. 4/20 = 0,4 × 0,5.'][i];
 }
 const key=id+'-'+i;
 if(!ok){feedback(id,false,no,more);return}
 tries[id]=0;
 if(!book.solved[key]){book.solved[key]=true;if(i+1===sizes[m-1])completarMision(id,id,10,b);else sumarXP(10,b)}
 note('Misión '+m+' · '+(i+1),yes);
 index[m]++;

 render(m);feedback(id,true,yes);refresh();
 if(b.hidden)el('again'+m).focus({preventScroll:true});
}
for(const m of [1,2,3]){
 while(book.solved['m'+m+'-'+index[m]])index[m]++;
 if(index[m]===sizes[m-1])index[m]=0;
 render(m);act('testm'+m,e=>grade(m,e.currentTarget));act('again'+m,()=>{index[m]=0;render(m)});
}
// Acompañamiento y bitácora.
const tips=[
 ['Escala','P(A) es una medida entre 0 y 1. En nuestros experimentos finitos equiprobables, 0 indica imposibilidad y 1 certeza.','Dos caras favorables de seis equivalen a 2/6 ≈ 33,33 %.'],
 ['Ensayos','En cada intento una moneda equilibrada tiene P(cara) = 1/2. El dado equilibrado tiene P(par) = 3/6 y P(6) = 1/6.','Si observas 4 caras de 10, 4 ÷ 10 = 40 %. La teoría sigue en 50 %.'],
 ['Evento','S contiene todo lo posible. El evento agrupa los resultados que cumplen la condición. Puede ser vacío o abarcar todo S.','Si sale 2, ocurrió «menor que 3» porque 2 pertenece a {1, 2}.'],
 ['Equiprobabilidad','Dos colores no tienen por qué tener la misma probabilidad. Cuenta fichas físicas.','Con una roja y dos verdes, P(roja) = 1/3 y P(verde) = 2/3.'],
 ['Pares','Cada rama de la moneda se combina con las seis caras. Escribe primero la moneda y luego el dado.','S2 significa sello y 2. En la tabla busca la segunda fila y la segunda columna.'],
 ['Regla clásica','Divide los resultados favorables entre el total solo cuando los resultados elementales sean equiprobables.','En un dado equilibrado, menor que 4 reúne 1, 2 y 3. P = 3/6 = 50 %.'],
 ['Conversión','El numerador cuenta los favorables y el denominador los posibles. Divide y multiplica por 100 para hallar el porcentaje.','4/10 = 0,40 = 40 %. Se admite coma o punto decimal.'],
 ['Reposición','Devolver mantiene la composición. Sin devolución, vuelve a contar los dos grupos.','Si retiras una azul de 2 azules y 3 rojas, quedan 1 azul y 3 rojas. P(azul) = 1/4.'],
 ['Condición','En P(A | B) toma como referencia el grupo B. Si P(B) vale cero, el cociente no está definido.','De 6 usuarios de una aplicación, 2 usan tableta. P(tableta dado que usa la aplicación) = 2/6.'],
 ['Independencia','Si P(B) es positiva, comprueba si P(A | B) = P(A). También puedes comparar la intersección con el producto.','Cara y 5 en moneda y dado independientes · 1/2 × 1/6 = 1/12.'],
 ['Coincidencias','A y B son independientes si P(A ∩ B) = P(A) × P(B). Una diferencia indica dependencia.','Si el producto es 0,25 y la intersección 0,10, conocer una condición cambia la probabilidad.'],
 ['Accesos','La frecuencia de cada equipo es su número de visitas sobre el total. Si el total es cero no hay proporción definida.','30 de 60 es la mitad. Usa los registros para elegir una prioridad y reconoce los límites de tu decisión.'],
 ['Pasaporte','El mapa te permite volver a las paradas pendientes. Solo se premian respuestas comprobadas.','Si repites una misión, se conserva el puntaje ya obtenido.'],
 ['Clasificar','El experimento es la acción. El espacio recoge todas las opciones. El evento es la condición que te interesa.','Lanzar moneda → {cara, sello} → obtener sello.'],
 ['Tarjetas','Cuenta los números que cumplen la condición. No confundas «mayor que» con «mayor o igual».','Mayor que 8 incluye 9 y 10. Hay 2 de 10, o 0,20.'],
 ['Conclusión','Revisa el denominador de cada cálculo y después compara el producto con la probabilidad conjunta.','Si un grupo tiene 5 personas y 2 cumplen una condición, la proporción en ese grupo es 2/5.']
];
const modal=el('journal');
function openPanel(title,content){
 modal.classList.toggle('route',title==='Mi ruta');
 put('topic',title);put('pages',content);modal.showModal();modal.scrollTop=0;
}
function help(i){
 const [title,tip,example]=tips[i];
 openPanel('Lía · '+title,'<div class="lia">'+guide([1,3,6,8,10,12].includes(i)?'pensar':'explicar')+'<p>'+tip+'</p></div><h3>Ejemplo resuelto</h3><p>'+example+'</p>');
}
const waymarks=[
 'M3 18H21M4 18V14M12 18V14M20 18V14M12 11L16 4M9 5H4V10',
 'M3 4H15V16H3ZM7 8H7.3M11 12H11.3M9 20H20V9',
 'M8 8L6 3H18L16 8M7 8H17Q28 22 12 21Q-4 22 7 8ZM10 14H14',
 'M3 12H10M10 12L17 5M10 12L17 19M17 3H21V7H17ZM17 17H21V21H17Z',
 marks[2],
 'M2 4H22L15 12V18L9 21V12Z',
 'M14 12A6 6 0 1 1 2 12A6 6 0 1 1 14 12M22 12A6 6 0 1 1 10 12A6 6 0 1 1 22 12',
 'M2 4H16V15H2ZM6 19H12M9 15V19M14 10H22V21H14Z'
];
function routeState(){
 const done=dSlides.map((_,i)=>!!estado.descubrimientos['d'+(i+1)]);
 const counts=sizes.map((_,i)=>Object.keys(book.solved).filter(k=>k.startsWith('m'+(i+1)+'-')&&book.solved[k]).length);
 const badges=keys.map(k=>!!estado.insignias[k]);
 const steps=done.filter(Boolean).length, stamps=badges.filter(Boolean).length;
 const missions=counts.filter((v,i)=>v===sizes[i]).length;
 return {done,counts,badges,steps,stamps,missions};
}
function map(){
 const {done,counts,badges,steps,stamps,missions}=routeState();
 const stopsHTML=dSlides.map((n,i)=>{
  const icon=svg(24,24,`<path d="${waymarks[i]}" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`);
  return btn(icon+'<span>'+tips[n-4][0]+'<small>'+(done[i]?'✓ Logrado':'Pendiente')+'</small></span>',
   `data-go="${n}" class="${done[i]?'ready':''}"`);
 }).join('');
 const tasksHTML=sizes.map((size,i)=>{
  const count=counts[i], finished=count===size;
  const label=finished?'✓ Completada':count?'En progreso':'Pendiente';
  return btn(`<span>0${i+1} · ${routes[i+4]}<small>${label}</small></span><b>${count}/${size}</b>`,
    `data-go="${17+i}" class="${finished?'ready':count?'active':''}"`);
 }).join('');
 const medals=seals.map((s,i)=>`<li class="${badges[i]?'ready':''}">${sealIcon(i)}<span>${s}</span><small>${badges[i]?'✓ Obtenido':'Pendiente'}</small></li>`).join('');
 openPanel('Mi ruta',`<div class="distance"><strong>${estado.xp} / 190 XP</strong><span>${Math.round(estado.xp*100/190)} %</span>
 <progress value="${estado.xp}" max="190" aria-label="Experiencia acumulada en XP"></progress></div>
 <h3>Descubrimientos · ${steps}/8</h3><div class="stations">${stopsHTML}</div>
 <h3>Misiones · ${missions}/3</h3><div class="quests">${tasksHTML}</div>
 <h3>Sellos del pasaporte · ${stamps}/5</h3><ul class="medals">${medals}</ul>
 <div class="links">${btn('Ver mapa ilustrado','data-go="16"')}${btn('Abrir bitácora','data-book')}</div>`);
}
function entries(){
 const {steps,missions,stamps}=routeState();
 const rows=[];rows.push(['Mi ruta · '+estado.xp+' / 190 XP',steps+'/8 descubrimientos · '+missions+'/3 misiones · '+stamps+'/5 sellos']);
 const first=book.initial;
 if(first)rows.push(['Primera predicción',first.guess+' caras previstas · '+first.results.filter(x=>x===0).length+' observadas en 10 intentos',first.results.filter(x=>x===0).length/10]);
 if(book.first)rows.push(['Última serie inicial',book.first.results.map(x=>x?'S':'C').join(' · ')+' · predicción '+book.first.guess]);
 function series(s,i,t=''){
 rows.push([t+events[i]+' · predije '+['menos que','igual a','más que'][s.pred]+' '+pct(target[i],1),s.hits+' aciertos de '+s.n+' · frecuencia '+pct(s.hits,s.n)+' · modelo '+pct(target[i],1),s.hits/s.n]);
 }
 if(book.lastSeries)series(book.lastSeries,book.lastSeries.i,'Serie anterior · ');
 Object.entries(book.rolls).forEach(([i,s])=>series(s,+i));
 if(book.web)book.web.forEach((x,i)=>rows.push([devices[i]+' · portal simulado',x+' de '+sum(book.web)+' visitas · '+pct(x,sum(book.web)),x/sum(book.web)]));
 return rows.concat(Object.entries(book.notes));
}
function journal(){
 openPanel('Bitácora del explorador','<p>Datos simulados · Los resultados provienen de tus experimentos. Las barras representan proporciones de 0 a 100 %.</p><label>Nombre opcional <input id="author" maxlength="70" autocomplete="off"></label><label>Mi conclusión <textarea rows="3" maxlength="500" id="ending" placeholder="¿Qué cambió entre tu predicción y los resultados?"></textarea></label><small>Tu reflexión se guarda en este navegador. El nombre solo se usa para la descarga.</small>'+btn('Descargar PNG','id="download"')+'<div id="log"></div>');
 el('ending').value=book.conclusion||'';
 el('ending').oninput=()=>{book.conclusion=val('ending');guardar()};
 for(const [t,line,r] of entries()){
 const row=document.createElement('p');row.textContent=t+' · '+line;
 if(r!=null){const meter=document.createElement('progress');meter.max=1;meter.value=r;meter.setAttribute('aria-label',t);row.append(meter)}
 el('log').append(row);
 }
 act('download',exportBook);
}
function exportBook(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),parts=[];
 canvas.width=1200;
 let y=90;
 function write(text,size=30,color='#123d36',bold=false){
 const font=(bold?'bold ':'')+size+'px Arial';ctx.font=font;
 let line='';
 function emit(){parts.push({line,font,color,y});y+=size+13;line=''}
 for(const token of text.trim().split(/\s+/)){
 if(line&&ctx.measureText(line+' '+token).width>1040)emit();
 if(line)line+=' ';
 for(const c of token){if(ctx.measureText(line+c).width>1040)emit();line+=c}
 }
 emit();y+=10;
 }
 write('EXPLORADORES DEL AZAR',48,gold,true);
 write('Bitácora de campo · Córdoba · Datos simulados',32,'white');
 y+=65;
 if(val('author').trim())write(val('author'),38,'#154c43',true);
 write('Barras de proporción · 0 % a 100 %',25);
 for(const [title,line,r] of entries()){
 write(title,30,'#135e52',true);write(line);
 if(r!=null){parts.push({y:y-21,r});y+=34}
 y+=15;
 }
 write('Mi conclusión',34,'#135e52',true);write(val('ending')||'Sin reflexión registrada.');
 write('La U en tu Colegio · Estadística y Probabilidad · Unidad 2',24);
 canvas.height=y+50;
 ctx.fillStyle='#fffaed';ctx.fillRect(0,0,1200,canvas.height);ctx.fillStyle='#123d36';ctx.fillRect(0,0,1200,198);
 for(const p of parts){
 if(p.r!=null){ctx.fillStyle='#d7e4e0';ctx.fillRect(80,p.y,1040,18);ctx.fillStyle='#157965';ctx.fillRect(80,p.y,1040*p.r,18)}
 else{ctx.fillStyle=p.color;ctx.font=p.font;ctx.fillText(p.line,80,p.y)}
 }
 canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.download='Bitacora-Exploradores.png';a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)});
}
act('passportBook',journal);
modal.onkeydown=e=>e.stopPropagation();
const QUIZ=[
 {pregunta:'¿Qué representa el espacio muestral?',opciones:['El resultado más frecuente','El conjunto de todos los resultados posibles','Solo los resultados favorables','El número de ensayos'],correcta:1,bien:'S reúne todas las posibilidades del experimento.',mal:'Distingue todo lo que puede suceder de lo que ya observaste.',objetivo:'o1'},
 {pregunta:'¿Cuál es la probabilidad de obtener un número par en un dado equilibrado de seis caras?',opciones:['1/2','1/3','2/3','1/6'],correcta:0,bien:'2, 4 y 6 son tres de seis resultados equiprobables. 3/6 = 1/2.',mal:'Cuenta las caras divisibles por dos y divide entre seis.',objetivo:'o2'},
 {pregunta:'¿Qué conjunto representa el evento «mayor que 4» al lanzar un dado de seis caras?',opciones:['{4, 5, 6}','{1, 2, 3, 4, 5, 6}','{5, 6}','{4}'],correcta:2,bien:'Solo 5 y 6 superan el límite.',mal:'La desigualdad es estricta. Excluye el propio 4.',objetivo:'o1'},
 {pregunta:'¿Qué permite calcular la probabilidad condicional?',opciones:['El tamaño de toda la población','La probabilidad de un evento dado otro de probabilidad positiva','La frecuencia sin filtrar registros','El número de resultados posibles'],correcta:1,bien:'La condición delimita el grupo de referencia.',mal:'En P(A | B), considera únicamente los casos de B.',objetivo:'o2'},
 {pregunta:'Dos eventos de probabilidad positiva son independientes cuando…',opciones:['Nunca ocurren juntos','Tienen igual probabilidad','Saber que uno ocurrió no cambia la probabilidad del otro','Siempre ocurren juntos'],correcta:2,bien:'La probabilidad condicionada coincide con la original.',mal:'Compara la probabilidad antes y después de conocer la condición.',objetivo:'o3'},
 {pregunta:'En Montería, una moneda equilibrada dio 8 caras en 10 intentos. ¿Cómo interpretas el resultado?',opciones:['La probabilidad teórica cambió al 80 %','La moneda necesariamente está defectuosa','El siguiente resultado debe ser sello','Se observó 80 % y el modelo sigue dando 50 %'],correcta:3,bien:'8/10 describe esa serie. Cada nuevo lanzamiento independiente conserva la probabilidad 1/2.',mal:'Una serie corta puede diferir del modelo teórico.',objetivo:'o1'},
 {pregunta:'En Lorica se elige al azar una de 10 fichas iguales al tacto. Hay 4 rojas, 3 azules y 3 verdes. ¿Qué probabilidad tiene la roja?',opciones:['40 %','30 %','33,33 %','60 %'],correcta:0,bien:'Hay cuatro favorables entre diez. 4/10 equivale al 40 %.',mal:'Cada ficha es equiprobable. Los colores tienen distintas cantidades.',objetivo:'o2'},
 {pregunta:'De 40 accesos, 20 fueron por Chrome. De estos, 12 desde celular. Si el acceso fue por Chrome, ¿qué probabilidad tiene el celular?',opciones:['30 %','55 %','60 %','50 %'],correcta:2,bien:'El grupo de referencia es Chrome. 12/20 = 60 %.',mal:'El denominador cambia al conocer el navegador.',objetivo:'o2'},
 {pregunta:'P(A) = 0,4, P(B) = 0,5 y P(A ∩ B) = 0,2. ¿Qué se concluye?',opciones:['Son dependientes por tener probabilidades distintas','Son independientes porque 0,4 × 0,5 = 0,2','Son incompatibles por tener probabilidades distintas','Son independientes porque 0,4 + 0,5 = 0,9'],correcta:1,bien:'El producto coincide con la probabilidad conjunta.',mal:'Compara el producto de las probabilidades con la intersección.',objetivo:'o3'},
 {pregunta:'Hay 4 fichas rojas y 6 azules. Sale una roja y se deja fuera. ¿Qué ocurre con la probabilidad de roja en la segunda extracción?',opciones:['Sigue en 4/10 por independencia','Aumenta a 4/9','Disminuye a 3/10','Disminuye a 3/9 por dependencia'],correcta:3,bien:'Quedan tres rojas entre nueve fichas. La primera extracción cambia la segunda probabilidad.',mal:'Actualiza tanto los casos favorables como el total.',objetivo:'o3'}
];
const portraitScreen=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const size=()=>portraitScreen.matches?{width:955,height:1220}:{width:1280,height:720};
if(!MOVIL)portraitScreen.addEventListener('change',()=>Reveal.configure(size()));
for(const input of all('input,select,textarea'))input.addEventListener('keydown',e=>e.stopPropagation());
for(const id of ['tick','intersection','decimal','percent','reverse','device0','device1','device2']){
 el(id).addEventListener('input',()=>{const fb=el(id).closest('.camp').querySelector('[id^=fb]');if(fb)fb.textContent=''});
}
for(const panel of all('.camp,.tools'))panel.addEventListener('touchstart',e=>{if(e.target.closest('input,button,textarea,select'))e.stopPropagation()},{passive:true});
const examTips=[
 'Piensa en un sorteo antes de sacar la primera ficha. ¿Qué anotarías para describirlo?',
 'Cada cara del dado equilibrado tiene la misma oportunidad.',
 '¿El enunciado incluye el valor del límite?',
 'Revisa qué información conoces de antemano.',
 'Prueba cada afirmación con dos lanzamientos de moneda.',
 'Distingue el modelo de los resultados de una sola serie.',
 'Identifica qué elementos se extraen al azar.',
 '¿Qué información ya conoces de ese acceso?',
 '¿Qué operación permite contrastar los tres datos?',
 'Imagina cómo queda la bolsa tras el primer intento.'
];
function visualExam(i){
 const graphic=[guide('pensar'),svg(420,205,six.map((x,i)=>die(x,65+(i%3)*106,5+Math.floor(i/3)*100)).join('')),svg(420,122,six.map((x,i)=>word(40+i*67,68,x,32,gold)).join('')),guide('explicar'),guide('pensar'),svg(420,174,coin('C',113,81,71)+coin('S',302,81,71)),tokens([4,3,3]),guide('explicar'),guide('pensar'),tokens([4,6])];
 put('aid',!examTips[i]?guide('logro')+'<p>Lía · Puedes volver a las estaciones para practicar.</p>':graphic[i]+'<p>Lía · '+examTips[i]+'</p>');
}
const quizCard=$('.quiz-tarjeta');
new MutationObserver(()=>{
 const q=quizCard.querySelector('h3');
 visualExam(parseInt(q?.textContent,10)-1);
 if(q?.textContent.startsWith('8.')&&!quizCard.querySelector('table')){
 q.insertAdjacentHTML('afterend','<table><tr><th>Accesos</th><th>Celular</th><th>Computador</th><th>Total</th></tr><tr><th>Chrome</th><td>12</td><td>8</td><td>20</td></tr><tr><th>Otro</th><td>10</td><td>10</td><td>20</td></tr><tr><th>Total</th><td>22</td><td>18</td><td>40</td></tr></table>');
 }
}).observe(quizCard,{childList:true});
ova.arrancar({
 alClic:b=>{
 if(b.dataset.go){if(modal.open)modal.close();go(+b.dataset.go)}
 else if(b.hasAttribute('data-map'))map();
 else if(b.hasAttribute('data-book'))journal();
 else if(b.hasAttribute('data-help'))help(slides.indexOf(b.closest('.field'))-3);
 },
 alEntrar:visit,
 alIniciar:()=>{
 if(MOVIL&&window.IntersectionObserver){
 const watcher=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting)visit(x.target)}),{threshold:.25});
 slides.forEach(s=>watcher.observe(s));
 }
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,textarea,select')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:QUIZ,mezclarOpciones:true,mensajes:{alto:'¡Expedición completada! Revisa qué decisiones puedes sustentar.',medio:'Prueba otra vez los filtros y las tarjetas.',bajo:'Vuelve a la escala y construye los resultados paso a paso.'}}
});
})();
