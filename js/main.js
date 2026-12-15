document.documentElement.classList.add('js');
// --vw = ancho del documento sin barra de scroll, para alinear las mitades a sangre con la grilla
const setVw=()=>document.documentElement.style.setProperty('--vw',document.documentElement.clientWidth/100+'px');
setVw();addEventListener('resize',setVw);
// Menú celular
const drawer=document.getElementById('drawer'),openBtn=document.querySelector('[data-open-drawer]');
function setDrawer(o){drawer.classList.toggle('abierto',o);drawer.setAttribute('aria-hidden',!o);openBtn.setAttribute('aria-expanded',o);
  if(o){drawer.querySelector('[data-close-drawer].menu-btn').focus()}else{openBtn.focus()}}
if(drawer&&openBtn){openBtn.addEventListener('click',()=>setDrawer(true));
drawer.querySelectorAll('[data-close-drawer]').forEach(b=>b.addEventListener('click',()=>setDrawer(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.classList.contains('abierto'))setDrawer(false)})}
// Buscador celular
const sBtn=document.querySelector('[data-toggle-search]'),sForm=document.getElementById('buscador');
if(sBtn&&sForm)sBtn.addEventListener('click',()=>{const o=!sForm.classList.contains('abierta');sForm.classList.toggle('abierta',o);sBtn.setAttribute('aria-expanded',o);if(o)sForm.querySelector('input').focus()});
// WhatsApp en celular: no tapa los botones de la portada mientras están a la vista
const wa=document.getElementById('whatsapp'),heroBtns=document.querySelector('.hero__btns');
if(heroBtns&&'IntersectionObserver' in window){new IntersectionObserver(([e])=>{wa.classList.toggle('oculto',e.isIntersecting&&innerWidth<=860)}).observe(heroBtns)}
// Entradas: cada bloque aparece una vez, al entrar en pantalla
(()=>{const els=[...document.querySelectorAll('[data-rv]')];if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){els.forEach(e=>e.classList.add('in'));return}
const io=new IntersectionObserver(en=>en.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.08});
els.forEach(e=>io.observe(e))})();
// Rueda del mouse suave: la página sigue a la rueda con inercia. No actúa con trackpad horizontal, zoom (Ctrl), pantallas táctiles ni movimiento reducido
(()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches||matchMedia('(pointer:coarse)').matches)return;
const de=document.documentElement,hdr=document.querySelector('.hdr');let target=scrollY,cur=scrollY,raf=0,last=0;
const max=()=>de.scrollHeight-innerHeight,clamp=v=>Math.max(0,Math.min(max(),v));
const inner=el=>{for(;el&&el!==document.body&&el!==de;el=el.parentElement){const o=getComputedStyle(el).overflowY;if((o==='auto'||o==='scroll')&&el.scrollHeight>el.clientHeight)return true}return false};
const tick=t=>{const dt=last?Math.min(t-last,64):16.7;last=t;cur+=(target-cur)*(1-Math.pow(1-.085,dt/16.7));
  if(Math.abs(target-cur)<.4){cur=target;scrollTo({top:cur,behavior:'instant'});raf=0;last=0;return}scrollTo({top:cur,behavior:'instant'});raf=requestAnimationFrame(tick)};
const go=y=>{if(!raf){cur=scrollY}target=clamp(y);if(!raf)raf=requestAnimationFrame(tick)};
addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||inner(e.target)||document.querySelector('.drawer.abierto,.carro.abierto'))return;
  e.preventDefault();let d=e.deltaY;if(e.deltaMode===1)d*=40;else if(e.deltaMode===2)d*=innerHeight;go((raf?target:scrollY)+d)},{passive:false});
addEventListener('scroll',()=>{if(!raf){target=cur=scrollY}},{passive:true});
addEventListener('keydown',()=>{if(raf){cancelAnimationFrame(raf);raf=0;last=0}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.getAttribute('href').length<2)return;const el=document.querySelector(a.getAttribute('href'));if(!el)return;
  e.preventDefault();go(el.getBoundingClientRect().top+scrollY-(hdr?hdr.offsetHeight:0));history.replaceState(null,'',a.getAttribute('href'))})})();
// Calculadora: las guías y los datos se dibujan sobre la foto una vez, al entrar en pantalla
(()=>{const c=document.querySelector('.calc');if(!c)return;if(!('IntersectionObserver' in window)){c.classList.add('c-run');return}
new IntersectionObserver((en,ob)=>{if(en[0].isIntersecting){c.classList.add('c-run');ob.disconnect()}},{threshold:.3}).observe(c)})();
// Notas de datos de ejemplo: siguen al cursor sobre el bloque que tiene data-tip (opiniones, grilla de productos)
document.querySelectorAll('[data-tip]').forEach(g=>{const t=document.getElementById(g.dataset.tip);if(!t)return;
let x=0,y=0,raf=0;const place=()=>{raf=0;const w=t.offsetWidth,h=t.offsetHeight;let l=x+18,tp=y+20;
if(l+w>innerWidth-12)l=x-w-14;if(tp+h>innerHeight-12)tp=y-h-14;t.style.transform=`translate(${l}px,${tp}px)`};
g.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;x=e.clientX;y=e.clientY;t.classList.add('on');if(!raf)raf=requestAnimationFrame(place)});
g.addEventListener('pointerleave',()=>t.classList.remove('on'))});

// Cómo comprar: el cambio de foto sigue el avance del scroll mientras la columna de la foto está fija.
// Paso 1 hasta que la sección llega arriba; luego los pasos 2, 3 y 4 se reparten en tercios del tramo fijo.
(()=>{const rows=[...document.querySelectorAll('.cp3__row')],fotos=[...document.querySelectorAll('.cp3__fotos img')],lado=document.querySelector('.cp3__lado'),list=document.querySelector('.cp3__list');if(!rows.length)return;let act=-1,raf=0;
const desk=matchMedia('(min-width:861px)');if(desk.matches)fotos.forEach(f=>f.loading='eager');
const set=n=>{if(n===act)return;act=n;rows.forEach((x,i)=>x.classList.toggle('on',i===n));fotos.forEach((f,i)=>f.classList.toggle('on',i===n))};
const check=()=>{raf=0;if(!desk.matches){set(0);return}
  const top=parseFloat(getComputedStyle(lado).top)||0,lr=list.getBoundingClientRect(),S=top+40;
  let E=top+lado.offsetHeight-lr.height;if(S-E<240)E=S-240;
  const p=(S-lr.top)/(S-E);set(p<=0?0:Math.min(3,1+Math.floor(p*3)))};
const pedir=()=>{if(!raf)raf=requestAnimationFrame(check)};
check();addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir)})();

// Carro desplegable: se abre desde el ícono del carro. Datos de ejemplo; cantidades, subtotales, total y barra de despacho gratis se recalculan en vivo
// Fase final (aún no vendida): carro desplegable con la barra «Te faltan $X para el despacho gratis». Para activarlo, poner true.
// En false el ícono lleva a la página del carro, y «Agregar al carro» guarda el producto en la compra
// (sessionStorage 'pf-compra', la misma que lee js/compra.js) y abre esa página.
const PF_CARRO_DESPLEGABLE=false;
const pfSinDesplegable=(ab,badge)=>{
 const DEF=[{id:'gp-rodon-64',nom:'Pack 10 guardapolvos rodón pino finger',img:'img/pack-guardapolvo-rodon.webp',med:'3/4 × 3″ · 11 × 64 mm',cont:'10 piezas de 3 m',pack:32900,pz:10,n:2,calc:'Calculado para 54 m + 10 % para cortes',href:'guardapolvo-rodon.html'},
  {id:'mp',nom:'Set marco de puerta recto pino finger',img:'img/set-marco-puerta.webp',med:'1½ × 4″ · 30 × 88 mm',cont:'1 set',pack:28500,pz:1,n:1,href:'#'}];
 const leer=()=>{try{return JSON.parse(sessionStorage.getItem('pf-compra')||'{}')}catch(e){return {}}};
 const np=(leer().lineas||DEF).reduce((a,l)=>a+l.n,0);
 badge.textContent=np;badge.hidden=!np;ab.setAttribute('aria-label',np?`Carro, ${np===1?'1 pack':np+' packs'}`:'Carro');
 window.pfCarro={agregar(x){const s=leer(),lin=s.lineas||DEF;
  const m=/ · (\d+ piezas? de [\d,]+ m)$/.exec(x.med||''),med=x.cont?(x.med.endsWith(' · '+x.cont)?x.med.slice(0,-x.cont.length-3):x.med):m?x.med.slice(0,m.index):x.med,
   cont=x.cont||(m?m[1]:x.pz>1?x.pz+' piezas':'1 unidad'),l=lin.find(y=>y.id===x.id);
  if(l){l.n+=x.n;if(x.calc)l.calc=x.calc}
  else lin.push({id:x.id,nom:x.nom,img:x.img,med,cont,pack:x.pack,pz:x.pz,n:x.n,calc:x.calc,unidad:x.unidad,href:x.href||'#'});
  s.lineas=lin;sessionStorage.setItem('pf-compra',JSON.stringify(s));location.href=ab.getAttribute('href')}}};
(()=>{const c=document.getElementById('carro');if(!c)return;const de=document.documentElement,ab=document.querySelector('[data-open-carro]'),badge=ab.querySelector('.cart__n');
if(!PF_CARRO_DESPLEGABLE){c.remove();pfSinDesplegable(ab,badge);return}
ab.setAttribute('aria-haspopup','dialog');ab.setAttribute('aria-controls','carro');
const UMBRAL=150000,fmt=n=>'$'+n.toLocaleString('es-CL'),q=s=>c.querySelector(s);
const ico={menos:'−',mas:'+',quitar:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
 mas2:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'};
let lineas=[
 {id:'gp-rodon-64',nom:'Pack 10 guardapolvos rodón pino finger',img:'img/pack-guardapolvo-rodon.webp',med:'3/4 × 3″ · 11 × 64 mm · 10 piezas de 3 m',pack:32900,pz:10,n:2,calc:'Calculado para 54 m + 10 % para cortes'},
 {id:'mp',nom:'Set marco de puerta recto pino finger',img:'img/set-marco-puerta.webp',med:'1½ × 4″ · 30 × 88 mm · 5,40 m',pack:28500,pz:1,n:1}];
const sug=[{id:'cr',nom:'Pack 10 cuartos rodón pino finger',img:'img/pack-cuarto-rodon.webp',med:'1 × 1″ · 18 × 18 mm · 10 piezas de 3 m',pack:18900,pz:10,n:1},
 {id:'pi',nom:'Pack 4 polines impregnados',img:'img/pack-polines-impregnados.webp',med:'4" × 2,44 m · 4 piezas',pack:24900,pz:4,n:1}];
const L=q('[data-c-lineas]');
const filaHTML=l=>`<li class="linea" data-id="${l.id}"><div class="linea__foto"><img src="${l.img}" alt=""></div><div>
 <div class="linea__top"><h3><a href="#">${l.nom}</a></h3><button class="linea__quitar" type="button" aria-label="Quitar ${l.nom}" data-quitar>${ico.quitar}</button></div>
 <p class="linea__med">${l.med}</p>${l.calc?`<span class="linea__calc">${l.calc}</span>`:''}
 <div class="linea__pie"><div class="linea__q" role="group" aria-label="Cantidad"><button type="button" aria-label="Quitar un pack" data-menos>${ico.menos}</button><output aria-live="polite">${l.n}</output><button type="button" aria-label="Agregar un pack" data-mas>${ico.mas}</button></div>
 <p class="linea__precio">${fmt(l.pack)} por pack${l.pz>1?` · ${fmt(Math.round(l.pack/l.pz))} por pieza`:''}<b>Subtotal ${fmt(l.pack*l.n)}</b></p></div></div></li>`;
const pintarSug=()=>{const ids=lineas.map(l=>l.id);q('[data-c-sug]').innerHTML=sug.filter(x=>!ids.includes(x.id)).map(x=>`<div class="sug"><img src="${x.img}" alt=""><p>${x.nom}<span>${fmt(x.pack)} por pack</span></p><button type="button" aria-label="Agregar al carro: ${x.nom}" data-sug="${x.id}">${ico.mas2}</button></div>`).join('')};
const totales=()=>{const np=lineas.reduce((a,l)=>a+l.n,0),tot=lineas.reduce((a,l)=>a+l.n*l.pack,0),txt=np===1?'1 pack':np+' packs';
 q('[data-c-npacks]').textContent=lineas.length?txt:'';q('[data-c-prod]').textContent=`Productos (${txt})`;q('[data-c-total]').textContent=fmt(tot);
 badge.textContent=np;badge.hidden=!np;ab.setAttribute('aria-label',np?`Carro, ${txt}`:'Carro');badge.classList.remove('pulso');void badge.offsetWidth;badge.classList.add('pulso');
 const env=q('[data-c-envio]'),ok=tot>=UMBRAL;env.classList.toggle('ok',ok);env.hidden=!lineas.length;
 q('[data-c-envio-txt]').innerHTML=ok?'Tu despacho es gratis':`Te faltan <b>${fmt(UMBRAL-tot)}</b> para el despacho gratis`;
 q('[data-c-barra]').style.setProperty('--p',Math.min(100,tot/UMBRAL*100)+'%');
 q('[data-c-vacio]').hidden=!!lineas.length;q('[data-c-pie]').hidden=!lineas.length;
 L.querySelectorAll('.linea').forEach(li=>{const l=lineas.find(x=>x.id===li.dataset.id);if(!l)return;li.querySelector('output').textContent=l.n;li.querySelector('[data-menos]').disabled=l.n<=1;li.querySelector('.linea__precio b').textContent='Subtotal '+fmt(l.pack*l.n)});pintarSug()};
L.innerHTML=lineas.map(filaHTML).join('');totales();badge.classList.remove('pulso');
c.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const li=t.closest('.linea'),l=li&&lineas.find(x=>x.id===li.dataset.id);
 if(t.hasAttribute('data-mas')){l.n++;totales()}
 else if(t.hasAttribute('data-menos')&&l.n>1){l.n--;totales()}
 else if(t.hasAttribute('data-quitar')){lineas=lineas.filter(x=>x!==l);li.classList.add('sale');setTimeout(()=>{li.remove();totales()},350);if(lineas.length)q('.carro__x').focus()}
 else if(t.dataset.sug){const x=sug.find(s=>s.id===t.dataset.sug);lineas.push({...x});L.insertAdjacentHTML('beforeend',filaHTML(x));L.lastElementChild.classList.add('entra');totales()}});
let prev=null;const set=o=>{c.classList.toggle('abierto',o);c.setAttribute('aria-hidden',!o);de.classList.toggle('carro-on',o);
 if(o){prev=document.activeElement;setTimeout(()=>q('.carro__x').focus(),60)}else if(prev)prev.focus()};
ab.addEventListener('click',e=>{e.preventDefault();set(true)});
// Las fichas agregan productos con window.pfCarro.agregar({id,nom,img,med,pack,pz,n,calc}): suma a la línea si ya está y abre el carro
window.pfCarro={agregar(x){const l=lineas.find(y=>y.id===x.id);
 if(l){l.n+=x.n;if(x.calc)l.calc=x.calc;const li=L.querySelector(`[data-id="${x.id}"]`);if(li&&x.calc){const k=li.querySelector('.linea__calc');if(k)k.textContent=x.calc;else li.querySelector('.linea__med').insertAdjacentHTML('afterend',`<span class="linea__calc">${x.calc}</span>`)}}
 else{lineas.push({...x});L.insertAdjacentHTML('beforeend',filaHTML(x));L.lastElementChild.classList.add('entra')}
 totales();set(true)}};
c.querySelectorAll('[data-close-carro]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();set(false)}));
document.addEventListener('keydown',e=>{if(!c.classList.contains('abierto'))return;if(e.key==='Escape')set(false);
 if(e.key==='Tab'){const f=[...c.querySelectorAll('a[href],button:not([disabled])')].filter(x=>x.offsetParent);const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});})();
// Carruseles móviles: puntos que muestran la tarjeta visible y llevan a cada una
document.querySelectorAll('[data-carrusel]').forEach(car=>{
 const items=[...car.children],dots=document.createElement('div');dots.className='dots';
 dots.innerHTML=items.map((_,i)=>`<button type="button" aria-label="Ir a ${i+1} de ${items.length}"></button>`).join('');
 car.after(dots);const bs=[...dots.children];
 const ir=i=>{const r=car.getBoundingClientRect(),q=items[i].getBoundingClientRect(),suave=!matchMedia('(prefers-reduced-motion:reduce)').matches;
  car.style.scrollSnapType='none';car.scrollTo({left:car.scrollLeft+q.left+q.width/2-(r.left+r.width/2),behavior:suave?'smooth':'auto'});
  clearTimeout(car._t);car._t=setTimeout(()=>car.style.scrollSnapType='',suave?700:0)};
 bs.forEach((b,i)=>b.addEventListener('click',()=>ir(i)));
 const act=()=>{const r=car.getBoundingClientRect(),x=r.left+r.width/2;let k=0,d=1e9;items.forEach((it,i)=>{const q=it.getBoundingClientRect(),e=Math.abs(q.left+q.width/2-x);if(e<d){d=e;k=i}});
  bs.forEach((b,i)=>b.setAttribute('aria-current',i===k))};
 car.addEventListener('scroll',act,{passive:true});addEventListener('resize',act);act();
});
