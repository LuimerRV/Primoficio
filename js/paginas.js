// =====================================================================
// PÁGINAS · despacho y retiro, guías y consejos, páginas de ayuda (fase 4)
// =====================================================================
const pgQuieto=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const pgEase='cubic-bezier(.22,1,.36,1)';

// ---------- Despacho: al elegir una comuna se marca su columna de tarifas ----------
(()=>{const t=document.querySelector('[data-tarifas]');if(!t)return;const bs=[...document.querySelectorAll('[data-com]')];
  bs.forEach(b=>b.addEventListener('click',()=>{const on=b.getAttribute('aria-pressed')!=='true';
    bs.forEach(o=>o.setAttribute('aria-pressed','false'));
    if(on){b.setAttribute('aria-pressed','true');t.dataset.zona=b.dataset.com}else delete t.dataset.zona}));
})();

// ---------- Guías: filtro por familia, con entrada suave de las tarjetas ----------
(()=>{const cs=[...document.querySelectorAll('[data-gu-f]')];if(!cs.length)return;const items=[...document.querySelectorAll('[data-fam]')];
  cs.forEach(c=>c.addEventListener('click',()=>{const f=c.dataset.guF;
    cs.forEach(o=>o.setAttribute('aria-pressed',String(o===c)));
    let k=0;items.forEach(it=>{const ok=f==='todas'||it.dataset.fam===f;const antes=!it.hidden;it.hidden=!ok;
      if(ok){it.classList.add('in');it.style.animation='none';if(!pgQuieto())it.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:450,delay:(antes?0:k++)*50,easing:pgEase,fill:'backwards'})}})}));
})();

// ---------- Ayuda: el índice marca la sección que se está leyendo ----------
(()=>{const ls=[...document.querySelectorAll('[data-idx] a')];if(!ls.length||!('IntersectionObserver' in window))return;
  const marcar=id=>ls.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)marcar(e.target.id)}),{rootMargin:'-25% 0px -65% 0px'});
  ls.forEach(a=>{const s=document.querySelector(a.hash);if(s)io.observe(s)});
  marcar(ls[0].hash.slice(1));
})();

// ---------- Buscador: busca por nombre o por medida («2 × 4», «2x4», «3/4 x 3», «puerta 80») ----------
(()=>{const g=document.querySelector('[data-bus-grilla]');if(!g)return;
  const cards=[...g.querySelectorAll('.pt[data-buscar]')],inp=document.querySelector('[data-bus-q]'),cab=document.getElementById('q');
  const titulo=document.querySelector('[data-bus-titulo]'),barra=document.querySelector('[data-bus-barra]'),nEl=document.querySelector('[data-bus-n]'),
        chipsEl=document.querySelector('[data-bus-chips]'),vacio=document.querySelector('[data-bus-vacio]'),inicio=document.querySelector('[data-bus-inicio]');
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[″"']/g,'')
    .replace(/(\d)\s*[x×*]\s*(?=\d)/g,'$1x').replace(/\s+/g,' ').trim();
  const palabras=s=>norm(s).split(/[^a-z0-9\/x]+/).filter(Boolean);
  cards.forEach(c=>{c._w=palabras(c.dataset.buscar)});
  const singular=t=>t.length>4?t.replace(/(es|s)$/,''):t;
  const calza=(c,toks)=>toks.every(t=>c._w.some(w=>/^\d/.test(t)?w===t:(w.startsWith(t)||w.startsWith(singular(t)))));
  const esc=s=>s.replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  let cat='todas',ultima='';
  function pintar(q,animar){
    const toks=palabras(q);const hay=toks.length?cards.filter(c=>calza(c,toks)):[];
    if(!toks.length){titulo.textContent='Busca por producto o medida'}
    else if(!hay.length){titulo.innerHTML='No encontramos “'+esc(q.trim())+'”.'}
    else{titulo.innerHTML='Resultados para “<span class="acento">'+esc(q.trim())+'</span>”'}
    inicio.hidden=!!toks.length;vacio.hidden=!toks.length||!!hay.length;barra.hidden=!hay.length;
    // categorías presentes, con su número
    const cuenta={};hay.forEach(c=>cuenta[c.dataset.cat]=(cuenta[c.dataset.cat]||0)+1);
    if(cat!=='todas'&&!cuenta[cat])cat='todas';
    chipsEl.innerHTML=Object.keys(cuenta).length>1?['todas',...Object.keys(cuenta)].map(k=>`<button class="chip" type="button" data-bus-cat="${esc(k)}" aria-pressed="${k===cat}">${k==='todas'?'Todas':esc(k)} <span class="mono">${k==='todas'?hay.length:cuenta[k]}</span></button>`).join(''):'';
    const vis=hay.filter(c=>cat==='todas'||c.dataset.cat===cat);
    nEl.textContent=vis.length+(vis.length===1?' producto':' productos');
    // los agotados van al final
    vis.sort((a,b)=>(+(b.dataset.stock>0))-(+(a.dataset.stock>0)));
    cards.forEach(c=>c.hidden=true);let k=0;
    vis.forEach(c=>{g.appendChild(c);c.hidden=false;c.classList.add('in');
      if(animar&&!pgQuieto())c.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:450,delay:Math.min(k++,8)*40,easing:pgEase,fill:'backwards'})});
    document.title=(toks.length?q.trim()+' · ':'')+'Buscar · Primoficio';
  }
  chipsEl.addEventListener('click',e=>{const b=e.target.closest('[data-bus-cat]');if(!b)return;cat=b.dataset.busCat;pintar(inp.value,true)});
  const q0=new URLSearchParams(location.search).get('q')||'';inp.value=q0;if(cab)cab.value=q0;pintar(q0,false);ultima=q0;
  let t;inp.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(()=>{if(inp.value===ultima)return;ultima=inp.value;cat='todas';
    pintar(inp.value,true);const u=new URL(location);inp.value.trim()?u.searchParams.set('q',inp.value.trim()):u.searchParams.delete('q');history.replaceState(null,'',u);if(cab)cab.value=inp.value},220)});
})();

// ---------- Seguimiento: estado del pedido y versión despacho o retiro (?entrega=…&estado=…) ----------
(()=>{const s=document.querySelector('[data-sg]');if(!s)return;const p=new URLSearchParams(location.search);
  const ret=p.get('entrega')==='retiro',est=Math.min(3,Math.max(1,parseInt(p.get('estado'))||2));
  document.querySelectorAll('[data-v-despacho]').forEach(e=>e.hidden=ret);document.querySelectorAll('[data-v-retiro]').forEach(e=>e.hidden=!ret);
  s.querySelectorAll('[data-paso]').forEach(li=>{const n=+li.dataset.paso;li.classList.toggle('hecho',n<est);li.classList.toggle('on',n===est);
    if(n===est)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')});
  s.style.setProperty('--avance',(est-1)/2);
  s.querySelectorAll('[data-ahora]').forEach(d=>d.hidden=+d.dataset.ahora!==est);
})();
