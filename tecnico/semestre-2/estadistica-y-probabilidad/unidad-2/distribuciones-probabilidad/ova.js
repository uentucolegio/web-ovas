(()=>{
'use strict';
const stops=[4,5,6,8,9,10,12,13],sizes=[5,3,4];
const ova=OVA.crear({clave:'ova-distribuciones-radio-sinu-v1',xpMax:200,descubrimientos:stops.map(n=>'d'+n)});
const {estado:E,guardar,MOVIL,MOVIMIENTO}=ova;
const done=E.trabajo??={}, $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)), el=id=>document.getElementById(id);
const slides=all('.fair'),put=(id,s)=>el(id).innerHTML=s,act=(id,f)=>el(id).onclick=f;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const fmt=n=>n.toLocaleString('es-CO',{maximumFractionDigits:2,useGrouping:false}),pct=v=>fmt(v*100)+' %';
const btn=(text,attr='')=>`<button type="button" ${attr}>${text}</button>`,jump=(t,n)=>btn(t,`data-go="${n}"`);
const box=(id,cl='')=>`<div id="${id}" class="${cl}"></div>`;
const svg=(w,h,s)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${s}</svg>`;
const gold='#ffda79',blue='#65e1d4',violet='#e0c4ff',red='#ffab9c';
const txt=(x,y,s,c='white',f=20)=>`<text x="${x}" y="${y}" font-size="${f}" fill="${c}" text-anchor="middle" font-weight="600">${s}</text>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const dark='#123b39';
const line=(x,y,a,b,c='white',w=3)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
const field=(id,label)=>`<label>${label} <input autocomplete="off" type="text" inputmode="text" maxlength="18" id="${id}"></label>`;
const range=(id,text,max,v,min=0)=>`<label class="slider">${text}<input id="${id}" type="range" min="${min}" max="${max}" value="${v}"><output for="${id}">${v}</output></label>`;
function value(s){
 const a=s.trim().replace(',','.').match(/^(\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*(\d+)|\s*(%))?$/);
 return a&&(a[2]===undefined||+a[2]>0)?+a[1]/(a[3]?100:a[2]===undefined?1:+a[2]):NaN;
}
const eq=(s,v)=>Math.abs(value(s)-v)<(Number.isInteger(v)?1e-9:.000051);
function stage(n,left,right){
 put('stage'+n,`<div class="layout"><div class="pizarra">${left}</div><div class="card">${right}<div id="fb${n}" role="status"></div></div></div>`)
}
const attempts={};
function feedback(n,ok,text,extra='',key=n){
 attempts[key]=ok?0:(attempts[key]||0)+1;
 const pane=el('fb'+n);pane.className=ok?'ok':'retry';
 pane.textContent=(ok?'✓ Lía · ':'Lía · Pista '+Math.min(2,attempts[key])+' · ')+(attempts[key]>1&&extra?extra:text);
}
function score(n,ok,yes,no,hint,b){
 feedback(n,ok,ok?yes:no,hint);
 if(ok&&stops.includes(n)){ova.descubrir('d'+n,b);sync()}
}
function choices(id,labels,fn){
 put(id,labels.map(t=>btn(t)).join(''));
 [...el(id).children].forEach((b,i)=>b.onclick=()=>fn(i,b))
}
function pick(id,i){[...el(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))}
function pulse(target){
 if(MOVIMIENTO)target?.animate([{opacity:.38,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
}
const lia=`<path d="M22 232Q-12 169 32 120Q70 71 131 124Q172 169 143 237" fill="#162434"/><path d="M8 275Q14 196 83 202Q145 197 160 275" fill="#f7c351"/><path d="M45 210L81 261L119 210" fill="#008875"/><circle cx="81" cy="161" r="56" fill="#c57d4f"/><path fill="#1d2736" d="M21 152Q30 72 106 105Q147 119 138 171L99 131L72 146L81 126Z"/><g stroke="#172c37" stroke-width="4" fill="none"><circle cx="58" cy="167" r="19"/><circle cx="105" cy="167" r="19"/><path d="M77 167H86M71 192Q81 203 92 192"/></g><circle cx="58" cy="167" r="4"/><circle cx="105" cy="167" r="4"/><path fill="#f9d481" d="M30 117Q26 46 83 62Q139 45 137 117Z"/><path stroke="#9d5527" stroke-width="14" d="M29 106H137"/><ellipse cx="82" cy="117" rx="82" ry="12" fill="#ffdf94"/><path d="M30 224L79 237L132 224V278H30Z" fill="#fffae3" stroke="#a16225" stroke-width="4"/><path d="M79 237V278" stroke="#bd9866" stroke-width="3"/>`;
function guide(mode){
 const thinking=mode==='pensar', happy=mode==='logro';
 const face=(lia.split('<path fill="#f9d481"')[0]+headset)
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}

const rect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path=(d,c,w=4,f="none")=>`<path d="${d}" stroke="${c}" fill="${f}" stroke-linecap="round" stroke-width="${w}"/>`;
const headset=path("M18 163C6 57 154 57 145 163",gold,10)+rect(7,147,21,45,dark)+rect(136,147,21,45,dark)+path("M144 181Q146 204 105 201",dark)+circle(104,201,7,gold);
const wave=(x,y,c)=>repeat(29,i=>{let a=4+22*Math.sin(i*.49)**2*Math.cos(i*.23)**2;return rect(x+i*6,y-a,4,2*a,c,2)});
const desk=(level=1)=>repeat(12,i=>{let x=84+i*31,c=[blue,red,violet][Math.floor(i/4)];return rect(x,352,18,57,'#10242f')+rect(x-3,390-Math.round(level*(i*7%35)),24,10,c)+circle(x+9,426,7,c)});
function studio(level){
 return svg(520,450,rect(2,2,516,446,'#102d35',19)+rect(18,19,484,230,'#ffc570',16)+circle(377,99,52,'#fff5b5')+
 path('M18 164Q115 88 219 163T502 149V241H18Z','none',0,'#259581')+path('M18 199Q293 151 502 205V246H18Z','none',0,'#85dfd5')+
 path('M357 181L388 54L420 184M370 120L409 158H366L402 120Z',dark,5)+circle(388,55,9,'#b12d38')+path('M366 34Q347 53 365 73M410 34Q429 53 410 73',dark)+
 rect(38,37,157,42,'#8b1e38')+txt(116,65,'● AL AIRE')+txt(270,69,'SINÚ',dark,26)+
 '<g transform="translate(164 -41) scale(1.32)">'+lia.split('<path fill="#f9d481"')[0]+headset+'</g>'+
 path('M24 307L58 122L144 188M56 142L135 214',dark,10)+rect(115,155,56,94,'#12323c',28)+repeat(6,i=>rect(125,176+i*10,36,4,gold))+path('M104 212Q107 283 183 241V212',red,7)+
 rect(32,263,456,72,'#081c29')+repeat(8,i=>rect(47+16*i,320-[3,6,12,22,42,38,20,6][i],11,[3,6,12,22,42,38,20,6][i],blue))+wave(180,299,red)+path('M360 319C401 319 392 274 421 274S440 319 478 319',violet,5)+desk(level))
}
put('scene',studio(1));
const coach=t=>'<div class="lia">'+guide('explicar')+'<div><b>Lía · Dirección de programación</b><p>'+t+'</p></div></div>';
put('coach',coach('Primero reconoce la variable, luego prueba el modelo y finalmente comunica qué significa el resultado.'));
const buttons=n=>box('b'+n,'options');
function ask(n,labels,answer,why,hint,extra){
 choices('b'+n,labels,(i,b)=>{pick('b'+n,i);score(n,i===answer,why,hint,extra,b)})
}
stage(2,guide('explicar')+'<b>Montería　·　Cereté　·　Lorica</b>','La antena se activa en 30 minutos. ¿Qué medirías para anticipar si habrá que alargar la franja de entrevistas?'+buttons(2));
ask(2,['Duración de cada entrevista','Número de botones de la consola','Color del micrófono'],0,'La suma de las duraciones permite compararlas con el tiempo disponible.','Busca una cantidad que puedas comparar con minutos.');
const fact=n=>n<2?1:n*fact(n-1);
const choose=(n,k)=>fact(n)/fact(k)/fact(n-k);
const bin=(n,p,k)=>choose(n,k)*p**k*(1-p)**(n-k);
const pois=(l,k)=>Math.exp(-l)*l**k/fact(k);
function tail(l,k){
 let sum=0,f=pois(l,k);
 for(let j=k;f>0;j++){sum+=f;f*=l/(j+1);if(f<sum*1e-16)break}
 return sum
}
const num=x=>x>0&&x<.00001?x.toExponential(3).replace('.',','):x.toLocaleString('es-CO',{maximumFractionDigits:6});
const pct6=x=>num(x*100)+' %';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const val=id=>+el(id).value;
const table=(cols,rows)=>'<table><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
function plot(a,k,color,labels=a.map((_,i)=>i),sample){
 const peak=Math.max(...a,...(sample||[])),axis=color===blue;
 const ceiling=axis?Math.ceil(peak*5)/5:peak;
 const start=axis?63:20,scale=134/ceiling,step=(482-start)/a.length;
 const grid=axis?repeat(3,i=>{
  const y=170-67*i;
  return txt(29,y+5,Math.round(50*i*ceiling)+'%', 'white',16)+line(start,y,484,y,'#96b5ad',1)
 }):line(18,171,484,171);
 return svg(500,212,grid+txt(250,21,sample?'Barras · modelo    ◆ ensayo':'Probabilidad por resultado',gold,17)+repeat(a.length,i=>{
 let x=start+step*i,h=scale*a[i];
 return rect(x+1,170-h,step-4,h,i===k?gold:color,2)+txt(x+step/2,198,labels[i],i===k?gold:'white',a.length>14?13:18)+(sample?path(`M${x+step/2} ${164-scale*sample[i]}l6 6 -6 6 -6 -6Z`,dark,1,'white'):'')
 }))+btn('Tabla de probabilidades','data-table')+'<template>'+table(['X','Modelo',...(sample?['Ensayo']:[])],a.map((v,i)=>[labels[i],pct6(v),...(sample?[pct6(sample[i])]:[])]))+'</template>'
}
const input=(ids,f)=>{for(const id of ids){el(id).oninput=()=>{const status=el(id).closest('.card').querySelector('[role=status]');if(status)status.textContent='';f();ids.forEach(k=>el(k).nextElementSibling.value=val(k))}}f()};

const task=(n,q)=>field('x'+n,q)+btn('Comprobar','id="test'+n+'"');
stage(4,box('send')+'Activa o desactiva cada envío para explorar X.','Si solo llega el segundo audio, X = 1. Si llegan todos, X = 3. ¿Qué valor también debes incluir para describir todos los resultados?'+buttons(4));
let sends=[0,1,0];
function send(){
 put('send',svg(500,171,repeat(3,i=>rect(9+i*164,5,151,98,sends[i]?blue:'#ffb392')+txt(85+i*164,64,sends[i]?'Llegó':'Falló',dark))+txt(250,150,'X = '+sends.reduce((a,b)=>a+b),gold,28))+repeat(3,i=>btn('Audio '+(i+1),'aria-pressed="'+!!sends[i]+'"')));
 all('#send button').forEach((b,i)=>b.onclick=()=>{sends[i]^=1;send();all('#send button')[i].focus()})
}
send();ask(4,['−1','0','4'],1,'Ningún envío también es posible. X toma 0, 1, 2 o 3.','Ensaya con los tres envíos fallidos.');
stage(5,box('dial'),'Cinco intentos permiten 0 a 5 mensajes correctos. Un tiempo de carga admite 3,2 o 3,25 segundos y valores intermedios.'+range('tune','Sintonía',100,65)+'¿Qué variable admite 3,225 como resultado?'+buttons(5));
input(['tune'],()=>{let v=val('tune');put('dial','Mensajes enviados · discreta'+svg(500,177,line(34,129,466,129)+repeat(6,i=>circle(35+i*86,40,15,i===Math.round(v/20)?gold:blue)+txt(35+i*86,84,i))+rect(31+4.3*v,110,8,39,gold)+txt(245,165,fmt(v/20)+' s'))+'Tiempo de carga · continua')});
ask(5,['Mensajes enviados','Tiempo de carga'],1,'El tiempo puede afinarse con más decimales.','Prueba dividir un segundo en mil partes.');
stage(6,'✓ llegó　× falló'+table(['Secuencia','X'],[ ['× ×',0],['× ✓',1],['✓ ×',1],['✓ ✓',2]])+box('dist'),'Cada secuencia pesa ¼. Para X = 0 hay una, así que P(X = 0) = ¼. Ajusta los casos con uno y dos éxitos.'+range('one','Un éxito',4,1)+range('two','Dos éxitos',4,1)+btn('Validar reparto','id="test6"'));
input(['one','two'],()=>put('dist','P(0), P(1), P(2)'+repeat(3,i=>{let x=[1,val('one'),val('two')][i];return '<div>'+i+'　<meter min="0" max="4" value="'+x+'"></meter> '+pct(x/4)+'</div>'})+'Suma = '+num((1+val('one')+val('two'))/4)));
act('test6',e=>score(6,val('one')===2&&val('two')===1,'¼ + ½ + ¼ = 1. Las frecuencias observadas pueden variar.','Agrupa las secuencias por X.','Cuenta ambos órdenes de un éxito.',e.currentTarget));
stage(7,'<h3>Ficha de emisión</h3>'+table(['Símbolo','Significado'],[ ['n = 5','Intentos fijos'],['p = 0,8','Éxito en cada uno'],['1 − p = 0,2','Fracaso'],['X','Total de éxitos'],['k','Cantidad buscada']]),'Si los cinco envíos dependen de una misma avería y el primero revela que la antena falló, ¿qué condición está en duda?'+buttons(7));
ask(7,['Número fijo','Independencia','Dos resultados'],1,'Saber que falló el primero cambia la probabilidad de los demás.','Piensa qué informa un fallo sobre el siguiente envío.');
stage(8,box('paths'),'C(n,k) = n! / [k! × (n−k)!]. El factorial multiplica los enteros desde 1 hasta n. Por convenio 0! = 1.<p>5! / (4! × 1!) = 120 / 24 = 5.</p>Mueve el único fallo para registrar las cinco secuencias.'+box('slots')+'<div id="ask8" hidden><p>Con p = 0,8, cada secuencia tiene probabilidad 0,8⁴ × 0,2 = 0,08192. ¿Cuál es la probabilidad de lograr cuatro éxitos en cualquier orden?</p>'+buttons(8)+'</div>');
let seen=new Set;
choices('slots',['1','2','3','4','5'],(i,b)=>{seen.add(i);pick('slots',i);paths();const all5=seen.size===5;el('ask8').hidden=!all5;el('fb8').className='';put('fb8',all5?'Registraste las cinco secuencias. Responde la pregunta para acreditar el hallazgo.':'Llevas '+seen.size+' de 5. Prueba otra posición.')});
ask(8,['0,08192','0,32768','0,4096'],2,'Son cinco secuencias distintas y todas valen lo mismo. 5 × 0,08192 = 0,4096.','0,08192 corresponde a una sola secuencia y 0,32768 a los cinco éxitos. ¿Cuántas filas registraste?','Suma la probabilidad de cada fila. Son cinco sumandos iguales.');
function paths(){put('paths','Posición del fallo · '+seen.size+'/5'+svg(430,265,repeat(5,i=>repeat(5,j=>circle(54+80*j,30+i*51,20,!seen.has(i)?'#426562':i===j?red:blue)+txt(54+80*j,37+i*51,!seen.has(i)?'·':i===j?'×':'✓',dark))))+'✓ éxito　× fallo'+[...seen].map(i=>' · '+(i+1)).join(''))}
paths();


stage(9,box('plot9'),range('n','Intentos n',20,5,1)+range('p','Éxito p (%)',100,80)+range('k','Objetivo k',5,4)+'<small>Predice cuántas series de cada 100 lograrán exactamente k éxitos. Redondea al entero más cercano.</small>'+field('pred','Predicción')+box('runs')+box('experiment'));
function transmission(N){
 const n=val('n'),p=val('p')/100;
 el('k').max=n;
 const k=val('k'),a=seq(n+1,j=>bin(n,p,j)),s=N?a.map(()=>0):null;
 for(let i=0;i<N;i++){let x=0;for(let j=0;j<n;j++)x+=Math.random()<p;s[x]++}
 put('plot9','P(X = k) = C(n,k) · p<sup>k</sup> · (1−p)<sup>n−k</sup>'+plot(a,k,blue,undefined,s?.map(x=>x/N))+`${choose(n,k)} × ${num(p)}<sup>${k}</sup> × ${num(1-p)}<sup>${n-k}</sup> = <b>${pct6(a[k])}</b>`);
 put('experiment',N?'Observado '+s[k]+'/'+N+' = '+pct(s[k]/N):'');
 return a[k]
}
input(['n','p','k'],()=>{transmission(0);put('fb9','')});
choices('runs',['10 series','100 series','1000 series'],(i,b)=>{
 let x=value(el('pred').value);
 if(!Number.isInteger(x)||x>100)return feedback(9,false,'Escribe una cantidad entera de 0 a 100.');
 let v=transmission(10**(i+1));score(9,x===Math.round(v*100+1e-10),'La frecuencia fluctúa. Más series suelen dar mayor estabilidad, sin garantizar coincidencia.','Compara tu predicción con el porcentaje teórico.','Multiplica la probabilidad por 100 y redondea.',b)
});
stage(10,box('clock'),'Cuatro mensajes por hora equivalen en media a dos en media hora. λ (lambda) = tasa por hora × minutos / 60.'+range('rate','Por hora',12,4)+range('minutes','Minutos',60,30,1)+task(10,'¿Cuánto vale λ? Usa dos decimales.')+btn('Simular intervalo','id="tick"'));
function messages(run=false){
 let l=val('rate')*val('minutes')/60,t=0,points=[];
 if(run)while((t+=-Math.log(1-Math.random())/l)<1)points.push(t);
 put('clock',waveLine(points)+`${val('rate')} × ${val('minutes')} / 60<p>${run?'Llegaron '+points.length+' mensajes. El promedio esperado es '+num(l)+'.':'Cada punto marcará una llegada.'}</p>`)
}
function waveLine(a){return svg(480,193,wave(150,39,red)+line(21,132,453,132)+txt(40,170,'0')+txt(405,170,val('minutes')+' min')+a.map((v,i)=>line(21+432*v,132,21+432*v,115-14*(i%4),red)+circle(21+432*v,115-14*(i%4),6,gold)).join(''))}
input(['rate','minutes'],()=>messages());act('tick',()=>messages(true));
act('test10',e=>score(10,Math.abs(value(el('x10').value)-val('rate')*val('minutes')/60)<.00501,'λ es un promedio y puede tener decimales. Simula varios intervalos para comparar.','Convierte primero los minutos a horas.','Divide los minutos por 60 y multiplica por la tasa.',e.currentTarget));
stage(11,box('plot11'),'P(X = k) = e<sup>−λ</sup> × λ<sup>k</sup> / k!<p>La constante e ≈ 2,71828 es la base del logaritmo natural. e<sup>−λ</sup> equivale a 1/e<sup>λ</sup>.</p>'+range('lambda','Media λ',10,2,1)+range('errors','Errores k',12,3)+box('steps')+'¿Pueden ocurrir más errores que el promedio?'+buttons(11));
input(['lambda','errors'],()=>{
 const l=val('lambda'),k=val('errors'),m=Math.max(8,k+1),t=tail(l,m);
 put('plot11',plot([...seq(m,i=>pois(l,i)),t],k,red,[...seq(m,i=>i),'≥'+m])+'Última barra · '+m+' o más errores<br>'+pct6(t)+' · Total incluido = 100 %');
 put('steps',`<p class="math">e<sup>−${l}</sup> × ${l}<sup>${k}</sup> / ${fact(k)} ≈ ${pct6(pois(l,k))}</p>`)
});
ask(11,['Sí','No'],0,'λ es una media. La última barra reúne toda la cola restante.','Compara el promedio con un límite máximo.');
const density=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
function area(a,b){
 let h=(b-a)/200,sum=0;
 for(let i=0;i<=200;i++)sum+=(i===0||i===200?1:i%2?4:2)*density(a+h*i);
 return sum*h/3
}
function bell(mu,s,d,compare=false){
 const X=x=>250+3.25*(x-70),Y=(x,m,v)=>187-1760*density((x-m)/v)/v;
 const curve=(m,v)=>seq(441,i=>[X(i/3),Y(i/3,m,v)].join(',')).join(' ');
 let lo=mu-d*s,hi=mu+d*s;
 return svg(500,231,(compare?path('M'+curve(70,10),gold,3):'')+path('M'+X(lo)+' 187L'+seq(181,i=>{let x=lo+(hi-lo)*i/180;return X(x)+' '+Y(x,mu,s)}).join(' ')+'L'+X(hi)+' 187Z','none',0,'#79569d')+path('M'+curve(mu,s),violet,5)+line(15,187,485,187)+line(X(mu),187,X(mu),Y(mu,mu,s),blue)+[lo,mu,hi].map((v,i)=>txt(X(v)+(i-1)*16,217,v)).join(''))+
 table(['Desde','Centro','Hasta','Área'],[ [lo,mu,hi,pct(area(-d,d))]])
}
stage(12,box('mix')+'Dorada · referencia μ = 70, σ = 10<br>Violeta · tu mezcla',range('mean','Centro μ',88,70,52)+range('sigma','Dispersión σ',18,10,4)+'<p>Conserva la media 70. Ajusta la curva para que los datos estén más dispersos que en la referencia.</p>'+btn('Comparar señales','id="test12"'));
input(['mean','sigma'],()=>put('mix',bell(val('mean'),val('sigma'),1,true)));
act('test12',e=>score(12,val('mean')===70&&val('sigma')>10,'La curva se ensancha y baja. El área entre μ − σ y μ + σ sigue siendo aproximadamente 68,27 %.','Fija el centro y busca una campana más ancha.','Con μ = 70 aumenta σ por encima de 10.',e.currentTarget));
stage(13,box('area'),'La altura es densidad. La probabilidad se mide con el área. En el modelo continuo P(X = 70) = 0. Para 70 ± 10 el área es 68,27 %.'+range('width','Desviaciones',3,1,1)+'¿Qué intervalo centrado contiene aproximadamente el 95 %?'+buttons(13));
input(['width'],()=>put('area',bell(70,10,val('width'))+'70 ± '+val('width')+' × 10'));
ask(13,['60 a 80','50 a 90','40 a 100'],1,'Dos desviaciones a cada lado cubren aproximadamente el 95,45 %.','Amplía el área sombreada.','Compara el área para una, dos y tres desviaciones.');
const hist=[ [1,4,10,16,10,4,1],[17,13,9,6,3,2,1],[2,12,8,3,8,12,2]];
stage(14,box('hist'),'Compara las frecuencias en siete intervalos de igual amplitud. ¿Qué muestra tiene un solo pico central y simetría aproximada?'+buttons(14)+btn('Enviar interpretación','id="test14"'));
let sample=0;
function histogram(i){sample=i;pick('b14',i);let a=hist[i];put('hist','Muestra '+(i+1)+svg(400,176,a.map((v,j)=>rect(25+j*50,170-8*v,50,8*v,violet,0)+txt(50+j*50,160-v*8,v)).join(''))+'Frecuencias de izquierda a derecha<br>'+a.join(' · '))}
choices('b14',['Muestra 1','Muestra 2','Muestra 3'],histogram);histogram(1);
act('test14',()=>feedback(14,sample===0,['Es compatible con una normal. La forma aporta evidencia, sin demostrar el modelo.','Hay una cola larga hacia la derecha.','Observa los dos picos. Puede haber dos grupos.'][sample]));
const models=['Binomial','Poisson','Normal','Faltan datos'];
const pool=[ ['Cinco envíos independientes, con éxito o fallo y p constante. Contamos éxitos.',0,'El número de ensayos está fijado y la probabilidad es estable.'],['Errores individuales por hora a tasa constante e independientes.',1,'El conteo se refiere al tiempo y cumple las condiciones del proceso.'],['Tiempos de respuesta con histograma de campana simétrica, sin extremos anómalos.',2,'La forma apoya una aproximación continua normal.'],['Solo conocemos el número medio de mensajes por hora.',3,'Falta saber si hay ráfagas, cambios en la tasa o dependencia.']];
stage(15,table(['Señal','Modelo posible'],[ ['Ensayos fijos y binarios','Binomial'],['Sucesos por intervalo','Poisson'],['Medida con campana','Normal']])+'Comprueba los supuestos antes de emitir.',box('story')+buttons(15)+btn('Otro mensaje →','id="next15"'));
let index=0;
function selector(){let [s,a,t]=pool[index];put('story',s);put('fb15','');ask(15,models,a,t,'Distingue ensayos, intervalo y medición.','Comprueba si hay suficiente evidencia para elegir.')}
selector();act('next15',()=>{index=(index+1)%4;selector()});


const reasons=['Ensayos fijos, independientes y con igual p','Conteo a tasa estable e independiente','Medida con forma de campana'];
const calls=[
 ['Correos de soporte en una hora. Llegan individualmente, con tasa estable e independencia.',1],
 ['Aciertos en diez preguntas de verdadero o falso con respuestas independientes e igual probabilidad de acertar.',0],
 ['Tiempo de carga de una página en segundos. El histograma es simétrico con un pico central y colas suaves.',2],
 ['Usuarios que abandonan un formulario en un minuto, sin agruparse, independientemente y a tasa estable.',1],
 ['Calificaciones finales de un grupo numeroso. El histograma se aproxima a una campana simétrica.',2]
].map(([q,i])=>[q,models.slice(0,3),i,reasons[i],i===0?'¿Hay un total fijo de intentos y dos resultados?':i===1?'Busca una ventana de tiempo con llegadas independientes.':'Examina la forma del histograma y la escala de la variable.']);
const tasks=[calls,[
 ['¿Probabilidad de exactamente cinco subidas exitosas?',['0,1176','0,3025','0,4900'],1,'C(6,5) × 0,7⁵ × 0,3 = 0,302526.','Incluye las seis ubicaciones posibles del fallo.'],
 ['¿Qué es más probable?',['Cinco éxitos','Seis éxitos','Igualmente probables'],0,'Cinco tiene probabilidad 0,302526 y seis, 0,117649.','Compara 6 × 0,7⁵ × 0,3 con 0,7⁶.'],
 ['¿Qué representan n y p? Explícalo en tu cierre radial.',['Tasa y tiempo','Probabilidad e intentos','Intentos y probabilidad por intento'],2,'n = 6 intentos y p = 0,70 en cada uno.','¿Cuál parámetro se expresa como una proporción?']
],[
 ['¿Cómo modelarías las consultas por hora?',['Binomial por éxito o fallo','Poisson por llegadas independientes a tasa estable','Normal por tener una media'],1,'El intervalo está fijado y los eventos cumplen los supuestos de Poisson.','Identifica qué se cuenta y cómo se producen las llegadas.'],
 ['¿Probabilidad de dos consultas en una hora?',['0,1494','0,2240','0,5000'],1,'e⁻³ × 3² / 2! ≈ 0,2240.','El promedio es 3 y el conteo solicitado es 2.'],
 ['¿Dónde se ubica una nota de 76?',['Cerca de la media','Muy lejos','Es imposible comparar'],0,'(76 − 75) / 8 = 0,125 desviaciones por encima.','Compara la distancia de un punto con la desviación.'],
 ['¿Por qué aproximar las notas con una normal?',['Hay un conteo por hora','Solo existe éxito o fracaso','La forma de campana permite interpretar intervalos'],2,'La forma observada apoya el modelo. Conocer solo media y desviación sería insuficiente.','Usa la evidencia sobre la forma, además de los parámetros.']
]];
const titles=['Sintoniza el modelo','Que la señal llegue','Radio Sinú al aire'];
const pos=[0,0,0],finished=m=>tasks[m].filter((_,i)=>done[m+'-'+i]).length;
function mission(m){
 const n=m+17,i=pos[m],id=m+'-'+i,[q,options,key,why,hint]=tasks[m][i];
 const nav=tasks[m].map((_,j)=>btn((done[m+'-'+j]?'✓ ':'')+(j+1),'data-step="'+j+'" aria-current="'+(i===j?'step':'false')+'"')).join('');
 stage(n,`<h3>Bloque 0${m+1} · ${finished(m)}/${sizes[m]}</h3>${svg(420,84,wave(118,42,[blue,red,violet][m]))}${nav}<p>${q}</p>`,
 buttons(n)+(m?'':'<label>¿Qué evidencia lo justifica?<select id="reason"><option value="">Elige una razón</option>'+[2,0,1].map(j=>`<option value="${j}">${reasons[j]}</option>`).join('')+'</select></label>')+btn('Verificar','id="test'+n+'"')+box('next'+m));
 all('.s'+n+' [data-step]').forEach((b,j)=>b.onclick=()=>{pos[m]=j;mission(m);$('.s'+n+' [aria-current=step]').focus()});
 let answer=-1;
 choices('b'+n,options,j=>{answer=j;pick('b'+n,j)});
 const next=()=>put('next'+m,i<sizes[m]-1?btn('Siguiente caso →','id="case'+m+'"'):jump('Volver a producción',16)+btn('Mi escaleta','data-report'));
 function advance(){next();if(el('case'+m))act('case'+m,()=>{pos[m]++;mission(m);$('#b'+n+' button').focus()})}
 if(done[id]){feedback(n,true,'Ya acreditado · '+done[id]);advance()}
 act('test'+n,e=>{
 if(answer!==key||(!m&&el('reason').value!==String(key)))return feedback(n,false,answer===key?'Revisa la justificación. '+hint:hint,'Lía recomienda volver al selector de la lámina 15. '+hint,id);
 if(!done[id]){
 done[id]=options[key]+' · '+why;
 if(finished(m)===sizes[m])ova.completarMision('m'+(m+1),'m'+(m+1),10,e.currentTarget);
 else ova.sumarXP(10,e.currentTarget);
 sync()
 }
 feedback(n,true,why+' Caso acreditado.');advance();
 })
}
tasks.forEach((_,m)=>mission(m));
const modal=el('journal');
function panel(title,body){
 put('topic',title);put('pages',body);if(!modal.open)modal.showModal();else modal.querySelector('form button').focus();modal.scrollTop=0
}
const dnames=['Resultados','Escala','Reparto','Secuencias','Transmisión','Mensajes','Mezcla','Área'];
const badges=['Oído estadístico','Sintonizador de modelos','Ingeniero de señal','Analista de audiencia','Productor de Radio Sinú'];
const won=i=>E.insignias[ ['explorador','m1','m2','m3','experto'][i]];
const found=n=>!!E.descubrimientos['d'+n];
const logos=['M6 22V12a10 10 0 0 1 20 0v10h-5v-8h5M6 14h5v8H6','M3 25V12h4v13ZM14 25V3h4v22ZM25 25V17h4v8Z','M3 7h26v17H3ZM4 8l12 10L28 8','M2 25Q10 25 12 13T20 13Q23 25 30 25','M11 9a5 5 0 0 1 10 0v6a5 5 0 0 1-10 0ZM6 14a10 10 0 0 0 20 0M16 24v5M11 29h10','M4 3v25h24M6 22L14 9l7 7 8-11','M5 5v22M16 5v22M27 5v22M1 10h8M12 22h8M23 14h8','M3 26Q16 -12 29 26ZM16 9v16'];
const icon=(i,active)=>svg(48,48,circle(24,24,23,active?[gold,blue,red,violet,'#ff9dc0'][i%5]:'#dbe1de')+'<g transform="translate(8 9)">'+path(logos[i],dark,2.6)+'</g>');
// Cada capa se utiliza en SVG y Canvas, sin descargar archivos de imagen.
function medal(i){
 const active=won(i),tone=active?[gold,blue,red,violet,'#ff96b5'][i]:'#dbe2e2';
 const ink=active?'#102d35':'#586769',paper=active?'#fff7d9':'#f8faf9';
 const shells=[
 'M32 3A27 27 0 1 1 31.99 3Z',
 'M32 2L57 16V44L32 59L7 44V16Z',
 'M6 12L32 3L58 12V31Q56 50 32 60Q8 50 6 31Z',
 'M32 2L60 30L32 59L4 30Z',
 'M32 2L41 8L52 8L55 19L62 30L55 40L52 52L40 52L32 60L22 52L12 52L9 40L2 30L9 19L12 8L23 8Z'];
 const symbols=[
 'M16 34V28A16 16 0 0 1 48 28V34M16 28H22V41H16ZM42 28H48V41H42ZM27 32H29L31 24L34 37L36 30H38',
 'M16 21H48V40H16ZM22 26H42M29 24V29M22 36V33M28 36V31M34 36V34M40 36V32M22 21L36 12',
 'M23 44L32 22L41 44M27 35L38 40M37 35L26 40M25 17Q19 22 25 27M39 17Q45 22 39 27M19 13Q10 22 19 31M45 13Q54 22 45 31',
 'M18 30H23L26 23L30 39L34 19L38 34L41 30H46M26 43H38',
 'M26 21A6 6 0 0 1 38 21V30A6 6 0 0 1 26 30ZM20 28A12 12 0 0 0 44 28M32 40V46M25 46H39M26 23H31M26 28H31M15 21V31M49 21V31'];
 return [
 ['M17 44L13 66L23 61L29 69L33 46M47 44L51 66L41 61L35 69L31 46',tone,ink,2],
 [shells[i],tone,ink,2.5],
 [symbols[i],null,ink,2.7],
 ['M52 40a11 11 0 1 0 .01 0Z',ink,paper,1.5],
 [active?'M47 51L51 55L58 47':'M48 50H56V56H48ZM49 50V48A3 3 0 0 1 55 48V50',null,paper,active?2.6:1.7]
 ]
}
const badgeArt=i=>svg(66,72,medal(i).map(([d,f,c,w])=>path(d,c,w,f||'none')).join(''));
const level=m=>finished(m)+'/'+sizes[m]+' · '+pct(finished(m)/sizes[m]);
function consoleView(full){
 const channels=[ [8,9],[10],[12,13]],status=E.xp===200?'Lista para emitir':E.xp>=100?'Prueba de señal':E.xp?'En producción':'En espera';
 const access=btn('Abrir guion de transmisión →','data-report');
 return `<div class="console"><div class="meter"><strong>${E.xp} / 200 XP · ${E.xp/2} %</strong><span class="signal">${svg(40,24,repeat(4,j=>rect(2+j*10,18-j*5,7,5+j*5,E.xp>[0,49,99,199][j]?gold:'#789191',1)))}${status}</span><progress aria-label="Preparación" value="${E.xp}" max="200"></progress></div>
 ${full?access:''}
 <div class="bank channels">${channels.map((a,i)=>{
  const tone=[blue,red,violet][i],count=a.filter(found).length;
  return btn('<strong style="color:'+tone+'">0'+(i+1)+' · '+models[i]+'</strong>'+svg(146,37,repeat(12,j=>rect(4+12*j,29-j*2,8,5+j*2,j<12*count/a.length?tone:'#577071',1)))+'Hallazgos '+count+'/'+a.length,'data-go="'+[7,10,12][i]+'"')
 }).join('')}</div>
 ${full?'<h3>Descubrimientos · 10 XP cada uno</h3><div class="pads">'+stops.map((n,i)=>btn(icon(i,found(n))+(found(n)?'✓ ':'')+dnames[i],'data-go="'+n+'" aria-label="'+dnames[i]+(found(n)?' logrado':' pendiente')+'"')).join('')+'</div><h3>Misiones de producción</h3>':''}
 <div class="bank missions">${titles.map((t,m)=>{
  const phase=finished(m)===sizes[m]?2:finished(m)?1:0;
  return btn('0'+(m+1)+' · '+t+'<small>'+['○ Pendiente','◐ En curso','✓ Completada'][phase]+'</small>'+level(m),'class="phase'+phase+'" data-go="'+(17+m)+'"')
 }).join('')}</div></div>
 <div class="collection">${badges.map((t,i)=>'<div>'+badgeArt(i)+t+'<small>'+(won(i)?'✓ Obtenida':'Bloqueada · '+['8 hallazgos','Misión 1','Misión 2','Misión 3','200 XP'][i])+'</small></div>').join('')}</div>
 ${full?'':access+btn('Ver descubrimientos','data-route')}`
}
function sync(){
 if(E.xp===200)ova.ganarInsignia('experto',el('stage16'));
 put('stage16',consoleView(false))
}
sync();
function dashboard(){panel('Mi cabina',consoleView(true))}
function report(){
 panel('Guion de transmisión · Radio Sinú al aire','<label>Nombre opcional<input id="person" maxlength="85"></label><label>Tu cierre de 30 segundos · ¿Qué ejemplo y resultado compartirías con tu comunidad para ayudarle a decidir?<textarea rows="4" maxlength="1500" id="memo"></textarea></label>'+btn('Descargar PNG','id="save"')+btn('Mi cabina','data-route')+'<details><summary>Leer escaleta como texto</summary><div id="plain"></div></details><canvas id="preview" width="1080" aria-label="Vista previa de la escaleta"></canvas>');
 el('memo').value=E.memo||'';el('person').value=E.person||'';
 const render=()=>{
 let blocks=[
 ['Apertura',(E.person||'Producción estudiantil')+' · '+new Date().toLocaleDateString('es-CO')+' · Córdoba · Datos simulados'],
 ['Preparación',E.xp+' de 200 XP · '+E.xp/2+' % · '+(E.xp===200?'Lista para emitir':'En preparación')],
 ['Pistas de audio',stops.map((n,i)=>dnames[i]+(found(n)?' ✓':' pendiente')).join('  /  ')],
 ['Llamadas de la audiencia',results(0,0,5)],
 ['Envíos desde Lorica',results(1,0,3)],
 ['Soporte técnico',results(2,0,2)],
 ['Notas del curso',results(2,2,4)],
 ['Niveles de producción',titles.map((t,i)=>t+' '+level(i)).join(' · ')],
 ['Colección',badges.filter((_,i)=>won(i)).join(' · ')||'Sin insignias todavía'],
 ['Cierre al aire',E.memo||'Reflexión pendiente']];
 function results(m,start,end){return tasks[m].slice(start,end).map(([q],j)=>q+' — '+(done[m+'-'+(j+start)]||'Pendiente')).join('\n')}
 el('plain').textContent=blocks.map(a=>a.join('\n')).join('\n\n');
 let canvas=el('preview'),c=canvas.getContext('2d');
 c.font='24px sans-serif';
 const wrap=t=>t.split('\n').flatMap(s=>{let a=[''];for(let word of s.split(' ')){if(c.measureText(a.at(-1)+' '+word).width>835)a.push('');for(let ch of word+' '){if(c.measureText(a.at(-1)+ch).width>835)a.push('');a[a.length-1]+=ch}}return a});
 let rows=blocks.map(([t,s])=>[t,wrap(s)]);
 canvas.height=320+rows.reduce((a,[,v],i)=>a+100+35*v.length+(i===7?168:i===8?218:i===4&&done["1-0"]&&done["1-1"]?200:0),0);
 function fill(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function write(x,y,t,font,f){c.fillStyle=f;c.font=font+'px sans-serif';c.fillText(t,x,y)}
 fill(0,0,1080,canvas.height,'#fff9e8');fill(0,0,1080,192,dark);
 write(60,79,'Radio Sinú al aire', 'bold 56',gold);write(60,139,'GUION DE TRANSMISIÓN   /   PROGRAMACIÓN EDUCATIVA',24,'white');
 for(let i=0;i<24;i++){let h=12+70*Math.sin(i*.4)**2;fill(774+10*i,85-h/2,6,h,blue)}
 let y=230;
 rows.forEach(([t,lines],i)=>{
 fill(50,y,80,58,[blue,red,violet][i%3]);write(70,y+40,String(i+1).padStart(2,'0'),'bold 30',dark);
 write(160,y+34,t,'bold 31',dark);y+=77;
 for(let l of lines){write(160,y,l,24,dark);y+=35}
 if(i===7)titles.forEach((_,j)=>{
  write(160,y+23,'M'+(j+1),22,dark);
  fill(220,y,550,28,'#9aaead');fill(222,y+2,546,24,'#e3ebe9');
  fill(222,y+2,546*finished(j)/sizes[j],24,['#00786e','#b73e30','#72489b'][j]);
  write(792,y+23,level(j),'bold 23',dark);y+=56
 });
 if(i===8){
  badges.forEach((name,j)=>{
   const x=156+j*174;
   c.save();c.translate(x-50,y);c.scale(1.55,1.55);
   for(const [d,f,stroke,width] of medal(j)){
    const shape=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(shape)}
    c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.stroke(shape)
   }
   c.restore();c.save();c.textAlign='center';
   const [first,...rest]=name.split(' ');
   write(x,y+136,first,'bold 21',dark);write(x,y+162,rest.join(' '),'bold 21',dark);
   write(x,y+192,won(j)?'Obtenida':'Bloqueada',19,dark);c.restore()
  });y+=218
 }
 if(i===4&&done['1-0']&&done['1-1']){
 write(160,y+22,'Probabilidades del modelo binomial · 6 envíos',23,dark);
 for(let k=0;k<=6;k++){let v=bin(6,.7,k);fill(167+116*k,y+145-300*v,84,300*v,k===5?'#077567':'#385968');write(175+116*k,y+175,k+'',22,dark)}y+=200
 }
 y+=23
 });
 write(60,y+38,'Radio Sinú   •   CINTIA   /   Universidad de Córdoba   •   Escaleta de producción',23,dark)
 };
 for(const id of ['memo','person'])el(id).oninput=e=>{E[id]=e.target.value;guardar();render()};
 render();act('save',()=>{let a=document.createElement('a');a.href=el('preview').toDataURL('image/png');a.download='Radio-Sinu.png';a.click()})
}


const quizData=[
 [2,'¿Cuándo usarías una binomial?',['Al medir estaturas','Con ensayos fijos independientes, dos resultados e igual p','Con cualquier promedio'],1,'Debe fijarse n y repetirse el mismo esquema de éxito o fallo.','Piensa en qué se repite y qué se mantiene.'],
 [1,'¿Qué variable es discreta?',['Estatura','Temperatura','Llamadas por hora','Peso'],2,'El total de llamadas toma valores enteros separados.','¿Se puede afinar la medida indefinidamente?'],
 [2,'¿Qué modela Poisson a tasa estable con sucesos individuales independientes?',['Una duración','Número de eventos en un intervalo','Una proporción continua'],1,'Se cuentan eventos en una ventana definida.','Distingue la ventana de lo observado.'],
 [1,'¿Qué muestra una distribución de probabilidad?',['Solo el valor que aparece con más frecuencia','Los valores posibles y la probabilidad de cada valor o intervalo','Los datos recogidos, en el orden en que llegaron'],1,'La distribución reúne todos los valores que puede tomar la variable y reparte entre ellos una probabilidad total de 1.','Recuerda la tabla de dos envíos. ¿Qué había junto a cada valor de X?'],
 [2,'¿En qué caso está mejor sustentada la aproximación normal?',['Hijos por familia','Carros por minuto','Estaturas con histograma de campana simétrica'],2,'La forma observada y una medición continua apoyan la aproximación.','Busca evidencia sobre la forma de los datos.'],
 [2,'Solo sabemos que una página tarda en promedio tres segundos en cargar. ¿Qué modelo está justificado?',['Normal','Poisson','Binomial','Falta información'],3,'El tiempo es continuo. Su promedio no determina la forma.','¿Qué sabes de la distribución además de su centro?'],
 [3,'En tres envíos independientes con p = 0,5, ¿cuánto vale P(X = 2)?',['0,375','0,125','0,5'],0,'Tres órdenes posibles por 0,5³ dan 0,375.','Cuenta los órdenes posibles.'],
 [3,'En Poisson con λ = 2, ¿cuál es la probabilidad de cero errores?',['0','0,1353','0,2707'],1,'2⁰ y 0! valen 1. Queda e⁻².','Revisa el factorial y la potencia.'],
 [3,'Con una normal de media 50 y σ = 5, ¿qué porcentaje hay entre 45 y 55?',['95,45 %','50 %','68,27 %'],2,'El intervalo cubre una desviación a cada lado.','Convierte la distancia al centro en unidades de σ.'],
 [3,'Si aumenta σ en la normal sin cambiar μ, ¿qué ocurre?',['Más ancha y baja, igual área','Más alta y estrecha','Se desplaza a la derecha'],0,'La dispersión aumenta manteniendo área 1 y centro fijo.','Distingue ubicación, altura y área.']
];
const questions=quizData.map(([o,pregunta,opciones,correcta,bien])=>({pregunta,opciones,correcta,bien,mal:bien,...[null,{objetivo:'o1'},{objetivo:'o2'},{objetivo:'o3'}][o]}));
function aid(){
 const i=parseInt($('.quiz-tarjeta h3')?.textContent,10)-1;
 put('aid',guide(quizData[i]?'pensar':'logro')+'<p>Lía · '+(quizData[i]?.[5]||'Revisa tus decisiones y vuelve a practicar.')+'</p>')
}
new MutationObserver(aid).observe($('.quiz-tarjeta'),{childList:true});
const tips=['Ensaya también el silencio total.','¿Podrías medir con más precisión?','Suma los casos equiprobables de cada valor.','Distingue un fallo compartido de uno independiente.','Cambia de lugar el único fallo.','Distingue series de intentos dentro de cada serie.','Ajusta la tasa a la duración de la ventana.','El factorial incluye todos los enteros positivos hasta k.','Mueve solo un parámetro cada vez.','Compara áreas, no alturas.','Busca colas desiguales o dos picos.','¿Qué datos te faltan para justificar la elección?','Entra en cada bloque para completar tu escaleta.','Relaciona la variable con los supuestos.','Dibuja dónde puede quedar el fallo.','Separa las consultas de las calificaciones.'];

function go(n){
 if(modal.open)modal.close();
 const s=slides[n-1];
 if(MOVIL)s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else{const {h,v}=Reveal.getIndices(s);Reveal.slide(h,v||0)}
 s.tabIndex=-1;s.focus({preventScroll:true})
}
modal.onkeydown=e=>e.stopPropagation();
for(const s of slides)s.addEventListener('touchstart',e=>{if(e.target.closest('button,input,select'))e.stopPropagation()},{passive:true});
const portrait=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const size=()=>portrait.matches?{width:950,height:1250}:{width:1280,height:740};
if(!MOVIL)portrait.addEventListener('change',()=>Reveal.configure(size()));
ova.arrancar({
 alClic:b=>{
  const d=b.dataset;
  if('table' in d)panel('Probabilidades por resultado',b.nextElementSibling.innerHTML);
  else if(d.go)go(+d.go);
  else if('route' in d)dashboard();
  else if('report' in d)report();
  else if('help' in d)panel('Lía · Dirección',coach(tips[slides.indexOf(b.closest('.fair'))-3]))
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:questions,mezclarOpciones:true,mensajes:{alto:'¡Buen trabajo! Revisa el fundamento de tus decisiones.',medio:'Repasa los tres canales.',bajo:'Practica con la cabina y vuelve a intentarlo.'}}
});
})();
