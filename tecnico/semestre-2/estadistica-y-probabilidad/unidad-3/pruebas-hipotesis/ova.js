(()=>{
'use strict';
const stops=[4,5,6,7,8,9,10,11,13,15];
const ova=OVA.crear({clave:'ova-hipotesis-cine-v1',xpMax:190,descubrimientos:stops.map(n=>'d'+n)});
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
const field=(id,label)=>`<label>${label} <input autocomplete="off" type="text" inputmode="decimal" maxlength="18" id="${id}"></label>`;
const range=(id,text,max,v,min=0)=>`<label class="slider">${text}<input id="${id}" type="range" min="${min}" max="${max}" value="${v}"><output for="${id}">${v}</output></label>`;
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
 const face=(lia.split('<path fill="#f9d481"')[0]+capArt)
  .replace('M71 192Q81 203 92 192',thinking?'M75 195Q83 191 90 195':happy?'M68 190Q81 212 96 190Z':'M71 192Q81 203 92 192')
  .replaceAll('cy="167" r="4"',thinking?'cy="163" r="4"':happy?'cy="166" r="5"':'cy="167" r="4"');
 const hand=thinking?'M123 260Q139 219 98 207':happy?'M132 253Q183 228 186 158':'M133 249Q177 256 183 212';
 const fingers=thinking?'M99 208l-12 -8':happy?'M186 158l-9 -20M187 157l7 -24M189 161l15 -13':'M183 212v-25M183 210l-12 -8';
 return svg(224,234,`<g transform="translate(14 -49) rotate(${thinking?-6:happy?5:0} 82 175)">${face}</g>
 <g transform="translate(8 -49)" stroke-linecap="round" fill="none"><path d="${hand}" stroke="#c57d4f" stroke-width="21"/><path d="${fingers}" stroke="#c57d4f" stroke-width="9"/><path d="M127 246l12 16" stroke="#ffcf68" stroke-width="35"/></g>`);
}

const rect=(x,y,w,h,c,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const path=(d,c,w=4,f="none")=>`<path d="${d}" stroke="${c}" fill="${f}" stroke-linecap="round" stroke-width="${w}"/>`;
const coach=t=>'<div class="lia">'+guide('explicar')+'<div><b>Lía · Dirección de Cine Sinú</b><p>'+t+'</p></div></div>';
const buttons=n=>box('b'+n,'options');
function ask(n,labels,answer,why,hint,extra){
 choices('b'+n,labels,(i,b)=>{pick('b'+n,i);score(n,i===answer,why,hint,extra,b)})
}
const table=(cols,rows)=>'<table><tr>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</table>';
const modal=el('journal');
function panel(title,body){
 put('topic',title);put('pages',body);if(!modal.open)modal.showModal();else modal.querySelector('form button').focus();modal.scrollTop=0
}
const won=i=>E.insignias[ ['explorador','m1','m2','m3','experto'][i]];
const found=n=>!!E.descubrimientos['d'+n];

const group=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const grid=(w,h)=>repeat(Math.ceil(w/25),i=>line(25*i,0,25*i,h,'#ffffff18',1))+repeat(Math.ceil(h/25),i=>line(0,25*i,w,25*i,'#ffffff18',1));
const capArt=path('M16 133Q-5 91 59 79Q130 62 147 117L142 130Q81 104 16 133Z','#1e293c',4,'#d04b42')+path('M84 116Q153 109 156 133Q126 135 84 116','#34243b',3,'#962838')+path('M26 141Q4 199 78 202','#203141',5)+rect(66,197,21,9,dark)+rect(18,139,15,38,'#193543');
const ink='#10293d',paper='#fffae7',val=id=>+el(id).value;
const film=(x,y,w)=>rect(x,y,w,17,ink,1)+repeat(Math.floor(w/16),i=>rect(x+4+i*16,y+5,9,7,paper,1));
const reel=(x,y,r,c)=>group(x,y,r/40,circle(0,0,40,c)+circle(0,0,35,ink)+circle(0,0,32,c)+repeat(5,i=>circle(21*Math.sin(i*1.25664),21*Math.cos(i*1.25664),8,ink))+circle(0,0,5,ink));
const slate=rect(0,0,136,65,ink)+film(0,0,136)+'<g transform="rotate(-12)">'+film(0,-17,136)+'</g>'+txt(68,48,'CINE SINÚ',gold,17);
const director=lia.split('<path fill="#f9d481"')[0]+capArt+group(17,232,.88,slate);
const palm=path('M4 193Q31 90 0 0','#153b42',13)+repeat(9,i=>'<g transform="rotate('+(i*38-156)+')">'+path('M0 0Q40-35 91 18Q54-2 0 0',ink,2,i%2?dark:ink)+'</g>');
const wave=repeat(126,i=>line(i*19%580,347+i*43%124,i*19%580+6+i%18,347+i*43%124,i%3?'#6ecbc8':gold,2));
const bell=repeat(72,i=>line(0+i*3,75-68*Math.exp(-((i-36)**2)/300),3+i*3,75-68*Math.exp(-((i-35)**2)/300),i>51?red:blue,4));
put('scene',svg(600,500,`<defs><linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#193456"/><stop offset=".32" stop-color="#b15f76"/><stop offset=".57" stop-color="#ffb369"/><stop offset="1" stop-color="#ffe9a6"/></linearGradient><clipPath id="poster"><rect width="600" height="500" rx="38"/></clipPath></defs><g clip-path="url(#poster)">`+
 rect(0,0,600,490,'url(#sunset)')+circle(130,213,79,'#ffe2a2')+repeat(38,i=>circle(i*83%600,i*13%100,i%2+1,paper))+
 repeat(5,i=>group(108+i*39,110+i%3*18,.7,path('M0 0q9-3 16 5q7-11 16-9',ink,3)))+
 path('M0 293Q96 214 218 272T600 240V399H0Z','none',0,'#346867')+
 repeat(19,i=>group(i*31,303-i%4*6,.8,rect(0,0,36,40,i%2?gold:red)+path('M-4 0L17-19L41 0Z',dark,2,ink)+rect(9,10,12,22,dark)))+
 rect(0,335,600,165,'#157781')+wave+group(36,142,1.12,palm)+path('M583 336Q551 182 568 93','#153b42',15)+path('M568 93Q519 85 487 31Q545 55 568 93Q534 32 552 0Q575 31 568 93Q578 23 599 19L597 46Q583 57 568 93Q594 67 599 86V112Q584 96 568 93',ink,2,ink)+
 path('M194 326Q261 306 341 324L316 340H219Z',ink,3,'#ce5b43')+circle(260,297,9,ink)+path('M246 320L256 305L271 305L281 320Z',ink,3,gold)+line(272,310,300,350,ink,4)+
 line(301,244,301,384,ink,9)+line(509,244,509,384,ink,9)+rect(250,97,306,183,gold,7)+rect(258,105,290,167,ink)+group(289,153,1.12,bell)+txt(410,140,'FUNCIÓN  /  08',gold,17)+line(283,240,535,240,paper,2)+
 '<path class="haz" d="M433 424L259 105H548L447 435Z" fill="#ffdf7a" opacity=".18"/>'+
 path('M0 422Q196 364 329 426T600 407V500H0Z',ink,3,ink)+group(38,139,1.23,director)+
 group(420,365,1,reel(30,5,34,gold)+reel(100,5,34,gold)+rect(9,37,132,68,'#27605f')+path('M9 47L-27 31V88L9 75Z',ink,3,gold)+repeat(5,i=>line(67+i*9,60,67+i*9,84,blue,4)))+film(0,482,600)+'</g>'));
const select=(id,t,a)=>'<label>'+t+'<select id="'+id+'">'+a.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')+'</select></label>';
function watch(ids,f){
 const update=()=>{for(const k of ids){let e=el(k);if(e.type==='range'){e.nextElementSibling.value=e.dataset.factor?fmt(e.value/e.dataset.factor):e.value;e.setAttribute('aria-valuetext',e.nextElementSibling.value)}}
 f()};ids.forEach(k=>el(k).oninput=update);update()
}
const test=(n,label='Comprobar')=>btn(label,'id="test'+n+'"');
function check(n,f,yes,no,hint){
 act('test'+n,e=>score(n,f(),yes,no,hint,e.currentTarget))
}
const screens=(a,b)=>svg(480,211,[a,b].map((v,i)=>group(6+238*i,6,1,rect(0,0,226,198,paper,13)+rect(10,10,206,112,i?'#2c6275':'#315546')+
 circle(75+i*59,57,31,i?red:gold)+path('M10 91Q76 35 119 81T216 70V122H10Z',dark,1,'#188b8c')+group(28+i*142,54,.34,palm)+
 rect(34,100,158,32,i?gold:blue)+txt(113,122,'Registrarme',ink,16)+txt(113,160,(i?'B':'A')+'  ·  '+pct(v),ink,20)+rect(13,175,200,9,'#b2c9ca')+rect(13,175,200*v,9,'#00716b'))).join(''));
stage(2,screens(.48,.56)+'Registros completados por visita · datos simulados',coach('Soy Lía. Diriges la calidad digital del estreno. ¿Qué pedirías antes de elegir una versión?')+buttons(2));
ask(2,['Solo el porcentaje mayor','Muestras y condiciones de la prueba'],1,'Así puedes valorar la incertidumbre y si la comparación es justa.','¿Es igual observar cinco visitas que cinco mil?');
const sequence=['Formular','Fijar α','Analizar','Decidir','Interpretar'];
let order=[];
stage(4,box('timeline')+'Ejemplo · ¿Las visitas tardan más de 3 s en promedio? Medimos una muestra para inferir sobre todas las visitas.', 'Monta la secuencia en orden. ¿Qué va primero?'+buttons(4)+test(4,'Volver al inicio'));
function sequenceView(){
 put('timeline',svg(460,155,film(0,5,460)+film(0,130,460)+repeat(5,i=>group(i*92,26,1,rect(1,0,88,98,i<order.length?gold:'#24575c')+txt(45,42,'0'+(i+1),i<order.length?ink:blue,26)+txt(45,79,order[i]||'···',ink,13)))))
}
choices('b4',[2,4,0,3,1].map(i=>sequence[i]),(i,b)=>{
 if(b.textContent!==sequence[order.length])return feedback(4,false,'Revisa qué información necesitas antes de este paso.','Sigue con '+sequence[order.length]);
 order.push(b.textContent);b.disabled=true;sequenceView();
 if(order.length===5)score(4,true,'El criterio precede a los datos. La última escena explica la decisión en contexto.','','',b);
 else feedback(4,true,['Define ahora el riesgo admisible.','Ya puedes estudiar la muestra.','Compara la evidencia con el criterio.','Explica el resultado al equipo.'][order.length-1])
});
act('test4',()=>{order=[];all('#b4 button').forEach(b=>b.disabled=false);sequenceView();put('fb4','')});sequenceView();
stage(5,'<h3>¿Supera los 3 segundos?</h3>'+svg(440,148,rect(4,10,208,125,blue)+rect(228,10,208,125,gold)+txt(108,52,'Referencia',ink)+txt(332,52,'Sospecha',ink)+txt(108,106,'H₀  μ ≤ 3',ink,30)+txt(332,106,'H₁  μ > 3',ink,30))+'Calculamos en el límite μ₀ = 3 s. La media muestral es evidencia, no la hipótesis.',
 'Se investiga si la tasa de registros cayó por debajo de 60 %. Clasifica las dos fichas.'+select('h5a','p ≥ 0,60',['Elegir','H₀','H₁'])+select('h5b','p < 0,60',['Elegir','H₀','H₁'])+test(5));
check(5,()=>val('h5a')===1&&val('h5b')===2,'H₁ recoge la caída y H₀ incluye la igualdad.','Ubica la sospecha de caída en la alternativa.','La referencia incluye el 60 %.');
const cases=['Tiempo medio superior a 2,5 s','Finalización inferior al 70 %','Conversión distinta entre A y B'];
const signs=['>','<','≠'],nulls=['≤','≥','='];
stage(6,box('script6')+'Cada prueba divide las posibilidades en dos grupos sin solapamiento. Completa los tres guiones.',select('case6','Escena',cases)+select('param','Parámetro',['μ','p','pB frente a pA'])+select('sign','Dirección de H₁',signs)+test(6));
let built=new Set();
watch(['case6','param','sign'],()=>{
 const k=val('case6'),m=val('param'),i=val('sign'),a=['μ','p','pB'][m],b=m===2?'pA':['2,5','0,70','?'][k];
 put('script6',m!==k?'¿Usarías una media, una proporción o dos tasas? Elige el parámetro para componer la escena.':svg(440,176,film(0,0,440)+txt(220,72,'H₀   '+a+' '+nulls[i]+' '+b,blue,29)+txt(220,125,'H₁   '+a+' '+signs[i]+' '+b,gold,29)+film(0,158,440))+'Escenas resueltas · '+built.size+'/3');put('fb6','')
});
act('test6',e=>{
 let k=val('case6');if(k!==val('param')||k!==val('sign'))return feedback(6,false,k!==val('param')?'Distingue tiempo medio, una tasa y dos tasas.':'Lee superior, inferior o distinta.','Usa μ para tiempo y p para proporciones. Distinta admite dos direcciones.');
 built.add(k);if(built.size<3){el('case6').value=[0,1,2].find(i=>!built.has(i));el('case6').oninput();feedback(6,true,'Guion correcto. Ahora cambia las piezas para la siguiente escena.')}
 else{el('case6').oninput();score(6,true,'Las tres pruebas tienen el parámetro y la dirección adecuados.','','',e.currentTarget)}
});
// Área normal superior. Serie central y fracción continua de Mills en la cola.
function tail(z){
 if(z<0)return 1-tail(-z);
 let density=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);
 if(z<2){let term=z,s=z;for(let i=3;i<65;i+=2){term*=z*z/i;s+=term}return .5-density*s}
 let r=0;for(let i=120;i>0;i--)r=i/(z+r);return density/(z+r)
}
const prob=(z,i)=>i===2?2*tail(Math.abs(z)):tail(i===0?z:-z);
function critical(alpha,i){
 let a=0,b=9;for(let k=0;k<58;k++){let m=(a+b)/2;if(prob(m,i===2?2:0)>alpha)a=m;else b=m}
 return (a+b)/2
}
function decimal(s){
 s=s.trim().replace(',','.');
 return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)&&s.replace('.','').length<=15?Number(s):NaN
}
const num=(x,k=5)=>Number(x.toFixed(k)).toString().replace('.',',');
const pv=p=>p===1?'1':Math.abs(p-.05)<1e-6?num(p,14):p<1e-7?'menos de 0,0000001':p>0.9999999&&p<1?'más de 0,9999999':num(p,7);
const conclusion=(p,a)=>p<=a?'Rechazar H₀':'No rechazar H₀';
function proportions(n,x,m,y){
 let two=m!==undefined;
 if(!(Number.isInteger(n)&&n>=1&&n<=100000&&Number.isInteger(x)&&x>=0&&x<=n&&(!two||(Number.isInteger(m)&&m>=1&&m<=100000&&Number.isInteger(y)&&y>=0&&y<=m))))return null;
 let base=two?(x+y)/(m+n):.6;
 if(Math.min(n,two?m:n)*Math.min(base,1-base)<10-1e-10)return false;
 let se=Math.sqrt(base*(1-base)*(1/n+(two?1/m:0)));
 let z=(two?y/m-x/n:x/n-base)/se;
 return {z,se,base,p:prob(z,two?2:1)}
}
// Fin del núcleo numérico.
const dirs=['Derecha · >','Izquierda · <','Bilateral · ≠'],alphas=['0,10','0,05','0,01'];
const alpha=id=>[.1,.05,.01][val(id)];
const axis=x=>242+52*x, height=x=>104*Math.exp(-x*x/2);
function curve(i,z,a,type){
 const c=critical(a,i),lim=type==='p'?(i===2?Math.abs(z):i===0?z:-z):c;
 const area=(l,r,color)=>{
  let d='M'+axis(l)+' 165';for(let k=0;k<=90;k++){let x=l+(r-l)*k/90;d+=' L'+axis(x)+' '+(165-height(x))}
  return path(d+' L'+axis(r)+' 165Z',color,1,color)
 };
 let crit=i===2?[-c,c]:[i? -c:c],color=type==='p'?gold:'#ffbfac';
 return svg(484,223,grid(484,223)+area(-4,4,'#287672')+(i!==1?area(lim,4,color):'')+(i!==0?area(-4,-lim,color):'')+
 line(34,166,450,166)+repeat(9,k=>txt(axis(k-4),187,k-4,paper,15))+txt(242,213,'Estadístico z · área = probabilidad',paper,15)+
 (type==='p'?'':crit.map(v=>'<g stroke-dasharray="5 3">'+line(axis(v),26,axis(v),166,red,2)+'</g>'+txt(axis(v),18,num(v,3),red,16)).join(''))+
 (z===null?'':line(axis(z),55,axis(z),167,'white',2)+circle(axis(z),165-height(z),4,'white')+rect(Math.min(396,Math.max(4,axis(z)-42)),30,84,24,ink)+txt(Math.min(438,Math.max(46,axis(z))),48,'z '+fmt(z),paper,16)))
}
const direction=id=>select(id,'H₁ · cola',dirs);
stage(7,box('view7')+'Coral · rechazo　/　Verde · no rechazo',direction('dir7')+'<p>Ejemplo · si buscamos un aumento, interesa la derecha. ¿Qué elegirías para detectar cualquier cambio en el tiempo medio?</p>'+test(7));
watch(['dir7'],()=>{let i=val('dir7');put('view7',curve(i,null,.05,'crit')+dirs[i]+(i===2?' · 2,5 % por cola':' · 5 % en una cola'))});
check(7,()=>val('dir7')===2,'Un cambio puede ser aumento o disminución.','¿Importan los tiempos menores y los mayores?','Usa ≠ cuando ambas direcciones importan.');
stage(8,box('alarms')+'Modelo continuo · bajo H₀ los p-valores son uniformes entre 0 y 1.',select('risk','Nivel α',alphas)+select('runs','Pruebas independientes',['100','1000'])+test(8,'Simular')+'<p>Si reduces α, ¿qué pasa con las falsas alarmas esperadas?</p>'+buttons(8));
el('risk').value=1;
function alarms(run){
 let n=val('runs')?1000:100,a=alpha('risk'),hits=0;
 let rows=repeat(n,k=>{let hit=run&&Math.random()<a;if(hit)hits++;
 return (hit?'<g transform="translate('+ (4+k%(n===100?20:50)*(n===100?23:9))+' '+(5+Math.floor(k/(n===100?20:50))*(n===100?25:8))+') scale('+(n===100?1:.4)+')">'+rect(0,0,18,18,red,1)+path('M4 4L14 14M4 14L14 4',ink,3)+'</g>':rect(4+k%(n===100?20:50)*(n===100?23:9),5+Math.floor(k/(n===100?20:50))*(n===100?25:8),n===100?18:7,n===100?18:6,run?blue:'#527675',2))});
 put('alarms',svg(470,164,rows)+(run?'× Coral · error I　■ Turquesa · sin error<br>':'')+'Esperadas · '+n+' × '+fmt(a)+' = '+fmt(n*a)+'<br>'+(run?'<b>Observadas · '+hits+' de '+n+' ('+pct(hits/n)+')</b><br>El azar puede dar otra cantidad en cada simulación.':'Cada luz será una prueba.'));el('b8').hidden=!run;put('fb8','')
}
watch(['risk','runs'],()=>alarms(false));act('test8',()=>alarms(true));
ask(8,['Aumentan','Disminuyen','Son idénticas'],1,'Con α menor, menos resultados extremos activan la alarma.','Compara 100 × 0,05 con 100 × 0,01.','Compara el valor esperado, no solo una ejecución.');
const zControl=id=>range(id,'z observado',350,200,-350).replace('type="range"','type="range" data-factor="100"');
function projector(n){
 let dual=n===11;
 stage(n,box('proj'+n),direction('dir'+n)+zControl('z'+n)+(dual?select('alpha11','Significancia α',alphas)+select('layer','Iluminar',['Región crítica','Área del p-valor']):'')+test(n,dual?'Fijar z = 2,10':'Fijar z = 3')+box('reto'+n)+buttons(n));
 act('test'+n,()=>{const slider=el('z'+n);slider.value=dual?210:300;slider.oninput()});if(dual){el('dir11').value=2;el('alpha11').value=1;el('z11').value=0}
 watch(['dir'+n,'z'+n,...dual?['alpha11','layer']:[]],()=>{
 put('fb'+n,'');let i=val('dir'+n),z=val('z'+n)/100,a=dual?alpha('alpha11'):.05,p=prob(z,i),type=dual&&!val('layer')?'crit':'p';
 const ready=dual?i===2&&a===.05&&z===2.1:i===0&&z===3;
 el('b'+n).hidden=!ready;
 put('reto'+n,ready?(dual?'Con estos valores, ¿qué decides?':'Frente a z = 2 en la misma cola (p ≈ 0,02275), ¿cómo cambia el área?'):(dual?'Reto · selecciona dos colas, α = 0,05 y z = 2,10.':'Reto · elige derecha y z = 3. El estadístico z mide distancias en errores estándar.'));
 put('proj'+n,curve(i,z,a,type)+(type==='p'?'Dorado · área del p-valor':'Coral · rechazo　/　Verde · no rechazo')+'<br>'+dirs[i]+' · z = '+fmt(z)+' · p ≈ '+pv(p)+(dual?'<br>α = '+fmt(a)+(type==='crit'?' · Límites críticos con líneas discontinuas.':' · Área bajo H₀ según la dirección elegida.'):'<br>El p-valor no es la probabilidad de que H₀ sea verdadera.'))
 })
}
projector(9);projector(11);
choices('b9',['Aumenta','Disminuye'],(i,b)=>score(9,val('dir9')===0&&val('z9')===300&&i===1,'A la derecha de 3 queda ≈ 0,00135. El p-valor no es la probabilidad de H₀.','Prueba con cola derecha y z = 3.','Compara la superficie dorada en 2 y 3.',b));
choices('b11',['Rechazar H₀','No rechazar H₀'],(i,b)=>score(11,val('dir11')===2&&val('alpha11')===1&&val('z11')===210&&i===0,'2,10 supera 1,96 y p ≈ 0,03573 es menor que 0,05.','Usa dos colas, α = 0,05 y z = 2,10.','Compara |z| con 1,96 o p con α.',b));
stage(10,box('rule')+'Barras a la misma escala. Compara los valores completos antes de responder.',field('a10','α · entre 0 y 1, sin extremos')+field('p10','p-valor suministrado · de 0 a 1')+'<p>Predice y comprueba. Prueba también la igualdad.</p>'+buttons(10));
el('a10').value='0,05';el('p10').value='0,054';
function compare(){
 let a=decimal(el('a10').value),p=decimal(el('p10').value);
 put('fb10','');if(!(a>0&&a<1&&p>=0&&p<=1)){put('rule','Usa coma o punto y completa ambos valores dentro del rango.');return}
 const w=410/Math.max(.1,a,p);
 put('rule',svg(460,148,txt(228,23,'α · '+fmtExact(a),blue)+rect(20,36,410,14,'#4e676b')+rect(20,36,a*w,14,blue)+txt(228,93,'p-valor · '+fmtExact(p),gold)+rect(20,108,410,14,'#4e676b')+rect(20,108,p*w,14,gold)));
 return [p,a]
}
const fmtExact=x=>String(x).replace('.',',');
watch(['a10','p10'],compare);
choices('b10',['Rechazar H₀','No rechazar H₀'],(i,b)=>{
 let v=compare();if(!v)return;let [p,a]=v;
 const why=fmtExact(p)+(p>a?' > ':' ≤ ')+fmtExact(a)+' · '+conclusion(p,a)+(p>a?'. Falta evidencia para descartarla. No se demuestra que sea verdadera.':'. El resultado alcanza el criterio de rechazo, incluida la igualdad.');
 score(10,i===Number(p>a),why,'Revisa la comparación. '+why,why,b)
});
function study(two){
 const n=two?13:12,ids=two?['nA','xA','nB','xB']:['nL','xL'];
 stage(n,box('study'+n),'<div class="pairs">'+ids.map((id,i)=>field(id,(i%2?'Registros':'Visitas')+(two?(i<2?' A':' B'):''))).join('')+'</div>'+
 test(n,'Ver cálculo')+btn('Restablecer','id="base'+n+'"')+(two?'<p>Si solo conoces 48 % y 56 %, ¿puedes calcular el p-valor?</p><p>La significancia no garantiza una mejora útil. Revisa costes y acceso antes del estreno.</p>'+buttons(n):'<p>Prueba 250 visitas y 130 registros. La misma tasa con más datos reduce el error estándar.</p>'));
 function draw(){
 let [N,x,M,y]=ids.map(k=>decimal(el(k).value)),v=proportions(N,x,M,y);
 put('fb'+n,'');el('test'+n).disabled=!v;
 if(two)el('b13').hidden=!v;
 if(!v)return put('study'+n,v===null?'Usa visitas enteras de 1 a 100 000 y registros entre cero y las visitas.':(two&&x===0?'A = 0 %. Variación relativa indefinida. ':'')+'No se aplica la aproximación normal. Exigimos al menos 10 éxitos y 10 fallos esperados bajo H₀ en cada grupo. Se requiere otro método.');
 const r=x/N,s=y/M;
 put('study'+n,(two?screens(r,s)+'B − A = '+fmt(100*(s-r))+' puntos porcentuales'+(r?' · relativo '+pct((s-r)/r):' · cambio relativo indefinido'):svg(460,165,repeat(100,i=>rect(11+i%20*22,12+Math.floor(i/20)*22,17,17,i<Math.round(100*r)?blue:'#55727a',3))+txt(230,152,'≈ '+Math.round(r*100)+' de cada 100 · meta 60 %',gold))+'Proporción observada · '+x+' / '+N+' = '+pct(r))+'<br><b>p-valor calculado ≈ '+pv(v.p)+'</b><br>'+conclusion(v.p,.05)+' con α = 0,05');
 act('test'+n,()=>panel('Cálculo · '+(two?'dos muestras':'una muestra'),'<p>Ejemplo simulado. Visitas independientes, una por persona. En cada grupo exigimos al menos 10 éxitos y 10 fallos esperados bajo H₀.</p><ol><li>'+(two?'H₀ propone pA = pB. H₁ propone pA ≠ pB. La proporción común estimada es ('+x+' + '+y+') / ('+N+' + '+M+') ≈ '+num(v.base):'H₀ propone p ≥ 0,60 y H₁ propone p < 0,60. Usamos el límite 0,60.')+'</li><li>Error estándar bajo H₀ · √['+num(v.base)+' × '+num(1-v.base)+' × (1/'+N+(two?' + 1/'+M:'')+')] ≈ '+num(v.se)+'</li><li>z ≈ ('+(two?num(s)+' − '+num(r):num(r)+' − 0,60')+') / '+num(v.se)+' ≈ '+num(v.z)+'</li><li>En la normal estándar usamos '+(two?'las dos colas más allá de |z|':'la cola izquierda hasta z')+'. El p-valor es aproximadamente '+pv(v.p)+'. '+conclusion(v.p,.05)+' al 5 %.</li></ol><p>Las cifras mostradas se aproximan. La decisión usa el cálculo completo.</p>'))
 }
 function reset(){ids.forEach((id,i)=>el(id).value=(two?[325,156,325,182]:[125,65])[i]);draw()}
 act('base'+n,reset);watch(ids,draw);reset()
}
study(false);study(true);
ask(13,['Sí','Faltan tamaños y diseño'],1,'La variabilidad depende de cuántas visitas independientes se observaron.','Cambia de 325 y 156 a 100 y 48.','Compara tasas iguales con tamaños diferentes.');
stage(14,box('matrix'),select('truth','Realidad simulada',['H₀ verdadera','H₀ falsa'])+select('action14','Decisión',['Rechazar','No rechazar'])+'<p>¿Qué corresponde a esa combinación?</p>'+buttons(14));
const matrix=['Error I','Correcta','Correcta','Error II'],cell=()=>val('truth')*2+val('action14');
watch(['truth','action14'],()=>{put('matrix',svg(460,220,txt(208,31,'Rechazar',gold)+txt(365,31,'No rechazar',gold)+repeat(4,i=>rect(139+i%2*151,53+Math.floor(i/2)*82,141,70,i===cell()?gold:'#427676'))+txt(69,97,'H₀ cierta',paper)+txt(69,177,'H₀ falsa',paper))+'La celda dorada representa tu escena.');put('fb14','')});
choices('b14',['Error I','Error II','Correcta'],(_,b)=>feedback(14,b.textContent===matrix[cell()],['Rechazar una H₀ verdadera dispara una falsa alarma.','No descartaste una H₀ verdadera.','Detectaste una diferencia real.','No rechazaste una H₀ falsa. La mejora pasó inadvertida.'][cell()]));
stage(15,screens(.48,.56)+'A · 480 KB　/　B · 810 KB<br>Prueba bilateral · p dado = 0,04 y α = 0,05','La mejora es de 8 puntos porcentuales. Respecto a A, 8 / 48 × 100 ≈ 16,67 %. ¿Qué propones para la sede?'+buttons(15));
ask(15,['Publicar B sin ajustes','Optimizar B y volver a probar','Declarar idénticas A y B'],1,'Hay evidencia de diferencia, pero B supera el límite en 210 KB.','Revisa tanto el p-valor como el peso.','La sede admite 600 KB. B necesita optimización.');
const titles=['Preparar la claqueta','Revisar la evidencia','El corte definitivo'];
const tasks=[
['¿Qué valor de H₀ se usa para contrastar si μ supera 2,5 s?',['μ = 2,5 s','μ > 2,5 s','μ ≠ 2,5 s'],0,'Calculamos en el límite de μ ≤ 2,5.','Busca el valor de referencia.'],
['¿Finalización inferior al 70 %?',['Dos colas','Cola derecha','Cola izquierda'],2,'Menor corresponde al extremo izquierdo.','Piensa dónde se ubican los valores pequeños.'],
['¿B convierte mejor que A? Elige H₁.',['pA = pB','pB > pA','pB < pA'],1,'Una tasa mayor en B refleja la mejora.','Lee el orden de las versiones.'],
['α = 0,05　·　p = 0,02',['No rechazar H₀','Rechazar H₀','Faltan datos'],1,'0,02 ≤ 0,05. Hay evidencia contra H₀.','Compara las centésimas.'],
['α = 0,01　·　p = 0,04',['No rechazar H₀','Rechazar H₀','Solo decidir con igualdad'],0,'0,04 supera el umbral de 0,01.','El nivel es más exigente que 0,05.'],
['¿Qué significa no rechazar H₀?',['H₀ es verdadera','La prueba es inútil','Evidencia insuficiente'],2,'Los datos no bastan para descartar H₀.','Distingue falta de evidencia de certeza.'],
['¿Cuál es la hipótesis nula?',['B convierte más','Igual conversión','A convierte más'],1,'La referencia es pA = pB.','Busca la ausencia de diferencia poblacional.'],
['Con α = 0,05 y p = 0,04…',['Rechazar H₀','No rechazar H₀','No se puede decidir'],0,'0,04 ≤ 0,05 indica evidencia de diferencia.','Compara el p-valor dado con el umbral.'],
['¿Qué sugieres al equipo?',['Mantener A por igualdad','Ignorar el análisis','Considerar B y revisar costes'],2,'B obtuvo 8 puntos más. Conviene valorar accesibilidad y costes.','Evalúa la diferencia y sus implicaciones.']
];
const finished=m=>tasks.slice(m*3,m*3+3).filter((_,j)=>done[3*m+j]).length;
const names=['Secuencia','Hipótesis','Guion','Colas','Riesgo','P-valor','Decisión','Regiones','Prueba A/B','Estreno'];
const badges=['Ojo cinematográfico','Guionista de hipótesis','Editor de evidencias','Director de pruebas A/B','Productor de Cine Sinú'];
const colors=[blue,gold,red,violet,'#ffab4f'];
const shells=['M32 3A29 29 0 1 1 31.99 3Z','M5 10L59 4V48L32 61L5 48Z','M32 2L59 17V47L32 62L5 47V17Z','M32 1L63 32L32 63L1 32Z','M32 2L42 12L56 10L55 24L63 34L52 43L50 57L36 55L24 62L17 50L4 45L9 31L4 18L19 15Z'];
const icons=['M11 32Q32 5 53 32Q32 59 11 32ZM24 32a8 8 0 1 0 16 0a8 8 0 1 0-16 0','M14 24H50V44H14ZM14 21L47 13M14 30H50M23 25l-4 5M34 25l-4 5M45 25l-4 5','M16 32a16 16 0 1 0 32 0a16 16 0 1 0-32 0M23 32h4M37 32h4M32 23v4M32 37v4M32 48H52','M15 23H49V41H15ZM32 23V41M21 36l3-8 3 8M38 28h5v8h-5Z','M18 30H39V44H18ZM39 35L49 29V45L39 39M18 23a5 5 0 1 0 10 0a5 5 0 1 0-10 0M30 23a5 5 0 1 0 10 0a5 5 0 1 0-10 0'];
function badge(i){return svg(64,66,path(shells[i],paper,2,won(i)?colors[i]:'#96adb4')+path(icons[i],ink,3))}
const frames=['M5 12h36M5 22h26M5 32h17','M5 11v23M18 11v23M5 22h13M28 22h13','M9 35l25-26 5 6-25 25H8Z','M2 35Q15 35 19 12T33 21Q37 35 45 35','M24 4L44 39H4ZM24 17v9M24 32v2','M6 42V10H22Q40 10 35 21T6 29','M5 24l13 12 24-26','M6 12v25h36M14 31V20M24 31V8M34 31V23','M4 10H44V37H4ZM24 10V37','M4 9h40v23H4ZM24 32v9M14 41h20'];
const trackArt=[
 'M4 19H44V41H4ZM4 16L40 6L42 11L5 21M5 26H43M14 19L9 26M25 19L20 26M36 19L31 26',
 'M3 7H34V32H3ZM4 13H31M9 7V13M18 7V13M27 7V13M20 28a9 9 0 1 0 18 0a9 9 0 1 0-18 0M36 35L44 43',
 'M5 7V41M43 7V41M5 14H43M5 34H43M12 7V14M36 7V14M12 34V41M36 34V41M19 18L30 24L19 30Z'
];
function plan(full){
 return '<div class="studio"><div class="deck">'+svg(90,90,reel(45,45,41,gold))+'<div><b>MONTAJE　/　'+E.xp+' de 190 XP · '+pct(E.xp/190)+'</b><progress aria-label="Progreso" max="190" value="'+E.xp+'"></progress>'+stops.filter(found).length+' de 10 escenas　·　'+Object.keys(done).length+' de 9 tomas</div></div>'+
 (full?btn('Acta de estreno · PNG','data-report')+'<small>↓ Elige una escena o desplázate hasta la colección</small><div class="strip">'+stops.map((n,i)=>jump('<span class="'+(found(n)?'lit':'')+'">'+svg(48,48,path(frames[i],'currentColor',3))+names[i]+'<small>'+(found(n)?'✓ Lista':'○ Pendiente')+'</small></span>',n)).join('')+'</div>':'')+
 '<div class="tracks">'+titles.map((t,m)=>jump('<strong>'+svg(48,48,path(trackArt[m],'currentColor',2.8))+'0'+(m+1)+' · '+t+'</strong><span>'+repeat(3,j=>'<i class="'+(done[m*3+j]?'on':'')+'"></i>')+'</span>'+['○ Pendiente','◐ En progreso','◐ En progreso','✓ Completada'][finished(m)]+' · '+finished(m)+'/3',17+m)).join('')+'</div>'+
 (full?'<div class="med">'+badges.map((t,i)=>'<div>'+badge(i)+'<span>'+t+'</span><small>'+(won(i)?'✓ Obtenida':'Bloqueada · '+['10 escenas','M1','M2','M3','190 XP'][i])+'</small></div>').join('')+'</div>':btn('Fotogramas e insignias','data-route'))+btn('Acta de estreno · PNG','data-report')+'</div>'
}
function dashboard(){panel('Mi sala de montaje',plan(true))}
function sync(){
 if(E.xp===190)ova.ganarInsignia('experto',el('stage16'));
 put('stage16',plan(false));put('count20',E.xp+' / 190 XP · '+Object.keys(done).length+' tomas acreditadas')
}
stage(20,svg(470,172,film(0,5,470)+group(25,53,1,slate)+txt(312,73,'COMITÉ DE',blue,22)+txt(312,111,'ESTRENO',gold,32)+film(0,147,470))+box('count20'),coach('Cita una cifra, explica tu decisión y reconoce una limitación. Tu reflexión es personal y no suma XP.')+btn('Preparar mi acta','data-report'));
for(let m=0;m<3;m++){
 const n=17+m;
 stage(n,(m===2?screens(.48,.56)+'A · 48 % / B · 56 % · p dado = 0,04':svg(440,134,group(15,56,.95,slate)+txt(297,79,'MISIÓN  0'+(m+1),gold,32)))+box('list'+m),box('take'+m));
 function take(j){
 let i=m*3+j,[t,a,k,why,hint]=tasks[i];
 put('list'+m,repeat(3,l=>btn((l===j?'▶ ':'')+(done[m*3+l]?'✓ ':'○ ')+'Toma '+(l+1),'aria-pressed="'+(l===j)+'"'))+'<small>▶ Selección · ○ Pendiente</small><p>'+finished(m)+' de 3 acreditadas</p>');
 all('#list'+m+' button').forEach((b,l)=>{b.setAttribute('aria-label','Toma '+(l+1)+(done[m*3+l]?' acreditada':' pendiente'));b.onclick=()=>{take(l);el('list'+m).children[l].focus()}});
 put('take'+m,'<b>Misión '+(m+1)+' · Toma '+(j+1)+' de 3</b><h3>'+t+'</h3>'+box('ans'+m,'options')+btn('Siguiente toma','id="next'+m+'"')+(m===2?btn('Comité','data-go="20"'):''));
 put('fb'+n,done[i]?'✓ Acreditada · '+done[i]:'');
 act('next'+m,()=>{take((j+1)%3);el('ans'+m).firstElementChild.focus()});
 choices('ans'+m,a,(l,b)=>{
  pick('ans'+m,l);
  if(l===k&&!done[i]){
   done[i]=a[l];if(finished(m)===3)ova.completarMision('m'+(m+1),'m'+(m+1),10,b);else ova.sumarXP(10,b);
   sync();el('list'+m).children[j].setAttribute('aria-label','Toma '+(j+1)+' acreditada');el('list'+m).children[j].textContent='▶ ✓ Toma '+(j+1);el('list'+m).lastElementChild.textContent=finished(m)+' de 3 acreditadas'
  }
  feedback(n,l===k,l===k?why:hint,['Revisa el parámetro y la dirección.','Solo se rechaza con p ≤ α.','Separa la evidencia del coste de implementación.'][m],30+i)
 })
 }
 take(Math.max(0,[0,1,2].findIndex(j=>!done[3*m+j])))
}
sync();
function report(){
 const options=['Recomendación pendiente','Considerar la versión A','Considerar la versión B','Realizar más pruebas'];
 panel('Acta de estreno · Cine Sinú','<label>Nombre opcional<input id="person" maxlength="85"></label>'+select('verdict','Dictamen personal',options)+'<label>Justificación y limitaciones · hasta 1500 caracteres<textarea placeholder="Incluye una cifra y una limitación." rows="4" maxlength="1500" id="memo"></textarea></label>'+btn('↓ Descargar acta PNG','id="save"')+btn('Mi sala de montaje','data-route')+'<details><summary>Leer acta en texto</summary><div id="plain"></div></details><canvas id="preview" width="1080" aria-label="Vista previa del acta"></canvas>');
 const canvas=el('preview'),c=canvas.getContext('2d');
 function render(){
 const block=[
 ['Ficha de producción',(E.person||'Nombre sin registrar')+' · Córdoba · '+new Date().toLocaleDateString('es-CO')+' · Datos simulados'],
 ['Sala de montaje',E.xp+' / 190 XP · '+pct(E.xp/190)+' · '+stops.filter(found).length+'/10 escenas · '+Object.keys(done).length+'/9 tomas'],
 ['Fotogramas · '+stops.filter(found).length+' de 10',names.map((t,i)=>t+' · '+(found(stops[i])?'✓':'pendiente')).join('   /   ')],
 ...titles.map((t,m)=>[t,tasks.slice(m*3,m*3+3).map(([q],j)=>q+'  →  '+(done[m*3+j]?'✓ '+done[m*3+j]:'Pendiente')).join('\n')]),
 ['Evidencia A/B',finished(2)===3?'Caso original · A 48 % y B 56 % · p dado = 0,04 · α = 0,05. Diferencia observada de 8 puntos porcentuales.':'Pendiente de acreditar las tres tomas A/B.'],
 ['Avance por misión',titles.map((t,m)=>'M'+(m+1)+' · '+finished(m)+'/3 · '+pct(finished(m)/3)).join('    /    ')],
 ['Colección · '+badges.filter((_,i)=>won(i)).length+' de 5',badges.map((b,i)=>b+' · '+(won(i)?'✓':'bloqueada')).join('   /   ')],
 ['Dictamen personal',options[E.verdict||0]+'\n'+(E.memo||'Reflexión pendiente')],
 ['Créditos','Centro de Innovación en TIC para el apoyo de la Docencia CINTIA · Universidad de Córdoba']];
 el('plain').textContent=block.map(b=>b.join('\n')).join('\n\n');
 const fill=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const text=(x,y,s,f=ink,size='27')=>{c.font=size+'px sans-serif';c.fillStyle=f;c.fillText(s,x,y)};
 c.font='27px sans-serif';
 const rows=block.map(([title,s])=>[title,s.split('\n').flatMap(t=>{
  let lines=[''];for(let word of t.trim().split(/\s+/)){
   if(lines.at(-1)&&c.measureText(lines.at(-1)+word).width>840)lines.push('');
   for(let ch of word+' '){if(c.measureText(lines.at(-1)+ch).width>840)lines.push('');lines[lines.length-1]+=ch}
  }return lines
 })]);
 canvas.height=350+rows.reduce((a,[,r])=>a+108+37*r.length,0)+35+148+135+(finished(2)===3?100:0);
 fill(0,0,1080,canvas.height,paper);fill(0,0,1080,215,ink);
 function strip(y){fill(0,y,1080,39,ink);for(let x=15;x<1070;x+=44)fill(x,y+10,26,18,paper)}
 strip(0);text(65,102,'CINE SINÚ    /    ACTA DE ESTRENO',gold,'bold 44');text(65,157,'El estreno de la evidencia    •    Unidad 3    /    08',paper,'30');
 for(let i=0;i<10;i++)fill(65+i*95,182,86,10,found(stops[i])?blue:'#415768');
 let y=250;
 function bar(r,t){text(145,y+23,t);fill(248,y,560,24,'#ceddd7');fill(248,y,560*r,24,'#137465');text(830,y+23,pct(r));y+=46}
 rows.forEach(([t,r],i)=>{
 fill(46,y,69,54,colors[i%5]);text(61,y+37,String(i+1).padStart(2,'0'),ink,'bold 30');text(145,y+37,t,ink,'bold 34');y+=82;
 r.forEach(l=>{text(145,y,l);y+=37});
 if(i===1)bar(E.xp/190,'XP');
 if(i===6&&finished(2)===3){bar(.48,'A');bar(.56,'B')}
 if(i===7)titles.forEach((_,m)=>bar(finished(m)/3,'M'+(m+1)));
 if(i===8){badges.forEach((_,j)=>{c.save();c.translate(159+167*j,y);c.scale(1.7,1.7);c.fillStyle=won(j)?colors[j]:'#bcc8cb';c.fill(new Path2D(shells[j]));c.lineWidth=3;c.strokeStyle=ink;c.stroke(new Path2D(icons[j]));c.restore()});y+=135}
 y+=26
 });
 strip(canvas.height-39)
 }
 for(let k of ['memo','person','verdict']){el(k).value=E[k]||(k==='verdict'?'0':'');el(k).oninput=e=>{E[k]=e.target.value;guardar();render()}}
 render();act('save',()=>{let a=document.createElement('a');a.href=canvas.toDataURL();a.download='Acta-Cine-Sinu.png';a.click()})
}
const quizData=[
[1,'¿Qué suele representar H₀?',['La mejora garantizada','Una afirmación de referencia, como igualdad','La decisión tomada','El resultado muestral'],1,'H₀ plantea la referencia poblacional que se contrasta.'],
[3,'Si el p-valor es menor o igual que α…',['Se rechaza H₀','Se prueba H₀','Se aumenta α','Se invierte H₁'],0,'El criterio de rechazo incluye la igualdad.'],
[1,'¿Qué indica α = 0,05?',['5 % de visitas erróneas','Riesgo máximo del 5 % de rechazar una H₀ verdadera','95 % de probabilidad de H₁','5 % de mejora'],1,'El riesgo se refiere a repeticiones bajo H₀.'],
[1,'¿Para qué sirve el p-valor?',['Valorar evidencia contra H₀','Medir el tamaño poblacional','Calcular la probabilidad de H₀','Fijar el coste'],0,'Resume la probabilidad de resultados al menos tan extremos bajo H₀.'],
[2,'¿Qué caso requiere comparar dos muestras?',['Dos grupos independientes con versiones A y B','Una tasa frente al 70 %','Una media frente a 3 s','Ordenar registros'],0,'Cada versión aporta un grupo de observaciones.'],
[2,'Se sospecha que la media supera 3 s. ¿Qué alternativa corresponde?',['μ = 3','μ < 3','μ > 3','μ ≠ 3'],2,'Superar orienta la prueba a la derecha.'],
[3,'p-valor exacto 0,050 y α = 0,05. ¿Qué procede?',['No rechazar','Rechazar H₀','Cambiar a bilateral','Faltan decimales'],1,'Los dos valores son iguales y cumplen p ≤ α.'],
[3,'p = 0,08 y α = 0,05. ¿Qué concluyes?',['Se demuestra H₀','Se rechaza H₀','Evidencia insuficiente para rechazar H₀','No existe efecto alguno'],2,'0,08 supera 0,05. No se demuestra igualdad.'],
[3,'Prueba bilateral con límites ±1,96 y z = 2,20. ¿Qué indica?',['Región de rechazo','Región de no rechazo','Solo importa la izquierda','z es una probabilidad'],0,'2,20 está más allá del límite derecho.'],
[3,'A obtiene 48 %, B 56 %, p bilateral = 0,04 y α = 0,05. ¿Qué recomiendas?',['Declarar igualdad','Publicar B sin revisar','Descartar B','Considerar B y valorar costes'],3,'Hay evidencia de diferencia. La mejora observada exige valorar también su viabilidad.']
];
const questions=quizData.map(([o,pregunta,opciones,correcta,bien])=>({...[null,{objetivo:'o1'},{objetivo:'o2'},{objetivo:'o3'}][o],pregunta,opciones,correcta,bien,mal:bien}));
all('.pizarra').forEach(e=>{e.setAttribute('aria-live','polite');e.setAttribute('aria-atomic','true')});
put('aid',guide('pensar')+'<p>Lía · Lee la pregunta completa. Distingue qué se supone, qué se observó y qué puedes concluir.</p>');
const tips=['Primero formula la pregunta y el criterio.','¿Qué valor incluye la igualdad?','Usa μ para el tiempo y p para la tasa.','Imagina el sentido del cambio.','Mira la frecuencia esperada, no una sola ejecución.','La probabilidad es área, no altura.','No redondees antes de decidir.','Cambia la iluminación sin mover z.','Duplica visitas y registros.','Mantén la tasa y cambia el tamaño.','¿Cuál era la realidad antes de decidir?','Compara el peso con el límite.','Cada pista tiene tres tomas.','Lee la dirección de la sospecha.','Compara el p-valor con el α de cada escena.','Separa la decisión formal de la práctica.','Incluye una cifra y una limitación.'];
function go(n){
 if(modal.open)modal.close();
 const s=slides[n-1];
 if(MOVIL)s.scrollIntoView({behavior:MOVIMIENTO?'smooth':'instant'});
 else{const {h,v}=Reveal.getIndices(s);Reveal.slide(h,v||0)}
 s.tabIndex=-1;s.focus({preventScroll:true})
}
const portrait=matchMedia('(min-width:700px) and (max-aspect-ratio:1/1)');
const size=()=>portrait.matches?{width:950,height:1250}:{width:1280,height:740};
if(!MOVIL)portrait.addEventListener('change',()=>Reveal.configure(size()));
ova.arrancar({
 alClic:b=>{
  const d=b.dataset;
  if(d.go)go(+d.go);
  else if('route' in d)dashboard();
  else if('report' in d)report();
  else if('help' in d)panel('Lía · Coordinación',coach(tips[slides.indexOf(b.closest('.fair'))-3]))
 },
 reveal:{...size(),scrollActivationWidth:0,keyboardCondition:e=>!modal.open&&!e.target.closest('input,select,textarea')&&!(e.target.closest('button,a')&&['Enter',' '].includes(e.key))},
 quiz:{preguntas:questions,mezclarOpciones:true,mensajes:{alto:'¡Buen trabajo! Revisa el fundamento de tus decisiones.',medio:'Repasa las regiones críticas.',bajo:'Practica con el proyector y vuelve a intentarlo.'}}
});
})();
